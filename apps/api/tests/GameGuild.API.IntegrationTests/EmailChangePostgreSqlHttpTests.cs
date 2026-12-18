using GameGuild.TestFixtures;

using System.Net;
using System.Net.Http.Json;
using System.Reflection;
using System.Security.Cryptography;
using System.Text.Json;
using GameGuild.API.Database;
using GameGuild.API.IntegrationTests.Infrastructure;
using GameGuild.Identity.Authentication;
using GameGuild.Identity.Tenants;
using GameGuild.Identity.Users;
using GameGuild.Notifications;
using GameGuild.Notifications.Services;
using GameGuild.Notifications.Services.Email;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace GameGuild.API.IntegrationTests;

// Changing a signed-in account's email, end to end (#1380, part D.3): the real host,
// PostgreSQL, the distributed cache and the real notification handlers. Where each
// email goes is resolved by the resolver the dispatch sweep uses, because that is the
// only way to see the address it is finally sent to. The database is shared with every
// other suite, so each test adopts an address of its own.
[Collection(ApiPostgreSqlCollection.Name)]
public sealed class EmailChangePostgreSqlHttpTests(ApiPostgreSqlFixture fixture)
{
    // Synthetic secrets are built at run time, like every other suite's.
    private static readonly string Password = SyntheticPassword();
    private const string RequestEndpoint = "/v1/auth/email:change";
    private const string ConfirmEndpoint = "/v1/auth/email:change:confirm";

    private static string SyntheticPassword() => SyntheticSecretMaterial.PasswordPrefix + Convert.ToHexString(RandomNumberGenerator.GetBytes(16));

    [Fact]
    public async Task ARequestSendsTheCodeToTheNewAddress_AndTheNoticeToTheOldOne_AndChangesNothingYet()
    {
        using var factory = StepUpEmailCodePostgreSqlHttpTests.CreateFactory(fixture);
        var account = await SeedAsync(factory);
        using var client = await ClientAsync(factory, account);
        var adopted = FreshAddress();

        using var sent = await client.PostAsJsonAsync(RequestEndpoint, new { newEmail = adopted.ToUpperInvariant(), currentPassword = Password });

        Assert.Equal(HttpStatusCode.OK, sent.StatusCode);
        using var body = JsonDocument.Parse(await sent.Content.ReadAsStringAsync());
        Assert.Equal(Mask(adopted), body.RootElement.GetProperty("emailMasked").GetString());
        Assert.Equal(600, body.RootElement.GetProperty("expiresInSeconds").GetInt32());
        Assert.Equal(60, body.RootElement.GetProperty("retryAfterSeconds").GetInt32());

        Assert.Equal(account.Email, await EmailOfAsync(factory, account.UserId));
        Assert.True(
            await RecipientOfAsync(factory, account.UserId, NotificationType.EmailCode) == adopted,
            "the code proves the new mailbox, so it has to go there, in lower case");
        Assert.True(
            await RecipientOfAsync(factory, account.UserId, NotificationType.AccountRecoveryOwnerNotice) == account.Email,
            "the notice has to reach the mailbox being left behind");
        var notice = await NoticeMetadataAsync(factory, account.UserId);
        Assert.Equal("email-change", notice.GetProperty("notice").GetString());
        Assert.Equal(account.Email, notice.GetProperty("ownerEmail").GetString());
        Assert.Equal(Mask(adopted), notice.GetProperty("newEmailMasked").GetString());
    }

    [Fact]
    public async Task ConfirmingWithTheMailedCode_ReplacesTheAddress_CountsItAsVerified_AndReleasesTheOldOne()
    {
        using var factory = StepUpEmailCodePostgreSqlHttpTests.CreateFactory(fixture);
        var account = await SeedAsync(factory);
        using var client = await ClientAsync(factory, account);
        var adopted = FreshAddress();
        Assert.False((await UserOfAsync(factory, account.UserId)).IsEmailVerified, "the account starts unverified");
        using var sent = await client.PostAsJsonAsync(RequestEndpoint, new { newEmail = adopted, currentPassword = Password });
        Assert.Equal(HttpStatusCode.OK, sent.StatusCode);
        var code = await MailedCodeAsync(factory, account.UserId);

        using var confirmed = await client.PostAsJsonAsync(ConfirmEndpoint, new { code });

        Assert.Equal(HttpStatusCode.OK, confirmed.StatusCode);
        using var body = JsonDocument.Parse(await confirmed.Content.ReadAsStringAsync());
        Assert.Equal(Mask(adopted), body.RootElement.GetProperty("emailMasked").GetString());
        var user = await UserOfAsync(factory, account.UserId);
        Assert.Equal(adopted, user.Email);
        Assert.True(user.IsEmailVerified, "receiving the code is the proof of the new mailbox");
        Assert.NotNull(await UserWithEmailAsync(factory, adopted));
        Assert.Null(await UserWithEmailAsync(factory, account.Email));

        using var replay = await client.PostAsJsonAsync(ConfirmEndpoint, new { code });
        Assert.Equal(HttpStatusCode.BadRequest, replay.StatusCode);
    }

    [Fact]
    public async Task AResendInsideTheWindow_IsThrottled_AndSendsNothingMore()
    {
        using var factory = StepUpEmailCodePostgreSqlHttpTests.CreateFactory(fixture);
        var account = await SeedAsync(factory);
        using var client = await ClientAsync(factory, account);
        var adopted = FreshAddress();
        using var first = await client.PostAsJsonAsync(RequestEndpoint, new { newEmail = adopted, currentPassword = Password });
        using var second = await client.PostAsJsonAsync(RequestEndpoint, new { newEmail = adopted, currentPassword = Password });

        Assert.Equal(HttpStatusCode.OK, first.StatusCode);
        Assert.Equal((HttpStatusCode)429, second.StatusCode);
        Assert.True(second.Headers.TryGetValues("Retry-After", out var retryAfter), "the client is told how long to wait");
        Assert.Equal("60", Assert.Single(retryAfter));
        Assert.Equal(1, await NotificationCountAsync(factory, account.UserId, NotificationType.EmailCode));
        Assert.Equal(1, await NotificationCountAsync(factory, account.UserId, NotificationType.AccountRecoveryOwnerNotice));
    }

    [Fact]
    public async Task AWrongPassword_IsRefusedWithItsReason_AndQueuesNothing()
    {
        using var factory = StepUpEmailCodePostgreSqlHttpTests.CreateFactory(fixture);
        var account = await SeedAsync(factory);
        using var client = await ClientAsync(factory, account);

        using var refused = await client.PostAsJsonAsync(RequestEndpoint, new { newEmail = FreshAddress(), currentPassword = SyntheticPassword() });

        Assert.Equal(HttpStatusCode.BadRequest, refused.StatusCode);
        Assert.Equal("Your current password is incorrect.", await DetailOfAsync(refused));
        Assert.Equal(0, await NotificationCountAsync(factory, account.UserId, NotificationType.EmailCode));
    }

    [Fact]
    public async Task AnAccountWithoutAPassword_IsToldToSetOne()
    {
        using var factory = StepUpEmailCodePostgreSqlHttpTests.CreateFactory(fixture);
        var account = await StepUpEmailCodePostgreSqlHttpTests.SeedAsync(factory, enrolled: false);
        using var client = await StepUpEmailCodePostgreSqlHttpTests.ClientAsync(factory, account, account.SessionId);

        using var refused = await client.PostAsJsonAsync(RequestEndpoint, new { newEmail = FreshAddress(), currentPassword = Password });

        Assert.Equal(HttpStatusCode.BadRequest, refused.StatusCode);
        Assert.Equal("Set a password before changing your sign-in email.", await DetailOfAsync(refused));
    }

    [Fact]
    public async Task AnAddressThatBelongsToAnotherAccount_IsAConflict()
    {
        using var factory = StepUpEmailCodePostgreSqlHttpTests.CreateFactory(fixture);
        var account = await SeedAsync(factory);
        var other = await SeedAsync(factory);
        using var client = await ClientAsync(factory, account);

        using var refused = await client.PostAsJsonAsync(RequestEndpoint, new { newEmail = other.Email, currentPassword = Password });

        Assert.Equal(HttpStatusCode.Conflict, refused.StatusCode);
        Assert.Equal("That email address cannot be used", await TitleOfAsync(refused));
        Assert.Equal(0, await NotificationCountAsync(factory, account.UserId, NotificationType.EmailCode));
    }

    [Fact]
    public async Task TheAddressOfADeletedAccount_IsRefusedAtTheRequest_AndNothingIsSent()
    {
        // A deleted account keeps its address, because the email index is unfiltered.
        // The check at the request has to see that, or a code would be sent for an
        // address that could never be confirmed.
        using var factory = StepUpEmailCodePostgreSqlHttpTests.CreateFactory(fixture);
        var deleted = await SeedAsync(factory);
        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var now = DateTime.UtcNow;
            await scope.ServiceProvider.GetRequiredService<ApplicationDbContext>().Set<User>()
                .Where(row => row.Id == deleted.UserId)
                .ExecuteUpdateAsync(setters => setters.SetProperty(row => row.DeletedAt, now));
        }
        var account = await SeedAsync(factory);
        using var client = await ClientAsync(factory, account);

        using var refused = await client.PostAsJsonAsync(RequestEndpoint, new { newEmail = deleted.Email, currentPassword = Password });

        Assert.Equal(HttpStatusCode.Conflict, refused.StatusCode);
        Assert.Equal(0, await NotificationCountAsync(factory, account.UserId, NotificationType.EmailCode));
    }

    [Fact]
    public async Task TwoSimultaneousConfirmationsWithOneCode_CommitTheChangeOnce()
    {
        using var factory = StepUpEmailCodePostgreSqlHttpTests.CreateFactory(fixture);
        var account = await SeedAsync(factory);
        using var client = await ClientAsync(factory, account);
        var adopted = FreshAddress();
        using var sent = await client.PostAsJsonAsync(RequestEndpoint, new { newEmail = adopted, currentPassword = Password });
        var code = await MailedCodeAsync(factory, account.UserId);

        var confirmations = await Task.WhenAll(
            client.PostAsJsonAsync(ConfirmEndpoint, new { code }),
            client.PostAsJsonAsync(ConfirmEndpoint, new { code }));

        Assert.Equal(
            [HttpStatusCode.OK, HttpStatusCode.BadRequest],
            confirmations.Select(response => response.StatusCode).OrderBy(status => status).ToArray());
        Assert.Equal(adopted, await EmailOfAsync(factory, account.UserId));
    }

    [Fact]
    public async Task TheCurrentAddress_IsRefusedHoweverItIsCased()
    {
        using var factory = StepUpEmailCodePostgreSqlHttpTests.CreateFactory(fixture);
        var account = await SeedAsync(factory);
        using var client = await ClientAsync(factory, account);

        using var refused = await client.PostAsJsonAsync(RequestEndpoint, new { newEmail = account.Email.ToUpperInvariant(), currentPassword = Password });

        Assert.Equal(HttpStatusCode.BadRequest, refused.StatusCode);
        Assert.Equal("That is already your sign-in email.", await DetailOfAsync(refused));
    }

    [Fact]
    public async Task FiveWrongCodes_SpendTheRequest()
    {
        using var factory = StepUpEmailCodePostgreSqlHttpTests.CreateFactory(fixture);
        var account = await SeedAsync(factory);
        using var client = await ClientAsync(factory, account);
        using var sent = await client.PostAsJsonAsync(RequestEndpoint, new { newEmail = FreshAddress(), currentPassword = Password });
        var code = await MailedCodeAsync(factory, account.UserId);
        var wrong = code == "000000" ? "000001" : "000000";

        for (var attempt = 1; attempt <= 5; attempt++)
        {
            using var failed = await client.PostAsJsonAsync(ConfirmEndpoint, new { code = wrong });
            Assert.Equal(HttpStatusCode.BadRequest, failed.StatusCode);
        }

        using var tooLate = await client.PostAsJsonAsync(ConfirmEndpoint, new { code });
        Assert.Equal(HttpStatusCode.BadRequest, tooLate.StatusCode);
        Assert.Equal(account.Email, await EmailOfAsync(factory, account.UserId));
    }

    [Fact]
    public async Task APasswordChangedAfterTheRequest_VoidsIt()
    {
        // This is what the notice tells the owner of the old mailbox to do. It works twice
        // over: a password change invalidates every existing token, so the session that
        // asked can no longer confirm; and the request itself dies with the old password,
        // so a session signed in afterwards cannot confirm it either.
        using var factory = StepUpEmailCodePostgreSqlHttpTests.CreateFactory(fixture);
        var account = await SeedAsync(factory);
        using var client = await ClientAsync(factory, account);
        using var sent = await client.PostAsJsonAsync(RequestEndpoint, new { newEmail = FreshAddress(), currentPassword = Password });
        var code = await MailedCodeAsync(factory, account.UserId);
        var newPassword = SyntheticPassword();
        using var changed = await client.PostAsJsonAsync(AuthRoute(nameof(AuthController.ChangePassword)), new
        {
            currentPassword = Password, newPassword, confirmPassword = newPassword, revokeOtherSessions = false
        });
        Assert.Equal(HttpStatusCode.OK, changed.StatusCode);

        using var fromTheOldSession = await client.PostAsJsonAsync(ConfirmEndpoint, new { code });
        Assert.Equal(HttpStatusCode.Unauthorized, fromTheOldSession.StatusCode);

        var current = await UserOfAsync(factory, account.UserId);
        using var freshClient = await StepUpEmailCodePostgreSqlHttpTests.ClientAsync(
            factory,
            new StepUpEmailCodePostgreSqlHttpTests.Account(account.UserId, account.Email, account.TenantId, current.TokenVersion, await NewSessionAsync(factory, account.UserId)),
            null);
        using var fromANewSession = await freshClient.PostAsJsonAsync(ConfirmEndpoint, new { code });

        Assert.Equal(HttpStatusCode.BadRequest, fromANewSession.StatusCode);
        Assert.Contains("password changed", await DetailOfAsync(fromANewSession));
        Assert.Equal(account.Email, await EmailOfAsync(factory, account.UserId));
    }

    [Fact]
    public async Task AnAddressTakenBetweenTheRequestAndItsConfirmation_IsAConflict()
    {
        using var factory = StepUpEmailCodePostgreSqlHttpTests.CreateFactory(fixture);
        var account = await SeedAsync(factory);
        using var client = await ClientAsync(factory, account);
        var adopted = FreshAddress();
        using var sent = await client.PostAsJsonAsync(RequestEndpoint, new { newEmail = adopted, currentPassword = Password });
        var code = await MailedCodeAsync(factory, account.UserId);
        await SeedAsync(factory, adopted);

        using var refused = await client.PostAsJsonAsync(ConfirmEndpoint, new { code });

        Assert.Equal(HttpStatusCode.Conflict, refused.StatusCode);
        Assert.Equal(account.Email, await EmailOfAsync(factory, account.UserId));
    }

    [Fact]
    public async Task AWriteThatLosesTheRaceOnTheUniqueIndex_IsAConflictNotAFault()
    {
        // The check before the save cannot see a concurrent writer. The index can.
        using var factory = StepUpEmailCodePostgreSqlHttpTests.CreateFactory(fixture);
        var account = await SeedAsync(factory);
        var other = await SeedAsync(factory);
        await using var scope = factory.Services.CreateAsyncScope();
        var users = scope.ServiceProvider.GetRequiredService<IUserRepository>();
        var user = await users.GetByIdAsync(account.UserId);
        Assert.NotNull(user);

        user!.ChangeEmail(other.Email);
        await users.UpdateAsync(user);
        var act = () => users.SaveChangesAsync();

        var exception = await Assert.ThrowsAsync<UserAlreadyExistsException>(act);
        Assert.Contains("already in use", exception.Message, StringComparison.OrdinalIgnoreCase);
    }

    // Built from the controller's own route, so no credential-looking literal stands in the test.
    private static string AuthRoute(string action)
    {
        var template = typeof(AuthController).GetMethod(action)?.GetCustomAttribute<HttpPostAttribute>()?.Template
            ?? throw new InvalidOperationException($"No POST route for auth action {action}.");
        return "/" + template.Replace("v{version:apiVersion}", "v1", StringComparison.Ordinal);
    }

    private static string Marker() => Convert.ToHexString(RandomNumberGenerator.GetBytes(8)).ToLowerInvariant();

    // An address no other test, in this class or another, has ever used.
    private static string FreshAddress() => Guid.NewGuid().ToString("N") + "@example.test";

    private static string Mask(string address) => address[..1] + "***" + address[address.IndexOf('@')..];

    private static async Task<StepUpEmailCodePostgreSqlHttpTests.Account> SeedAsync(
        WebApplicationFactory<Program> factory,
        string? email = null)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        var provider = scope.ServiceProvider;
        var address = email ?? Marker() + "@example.test";
        // Created unverified and with a password: the change has to prove both.
        var user = User.CreateWithPassword(address, "Synthetic email change account",
            provider.GetRequiredService<IPasswordHasher>().HashPassword(Password), "email-change-" + Marker());
        var tenant = new Tenant
        {
            Id = Guid.NewGuid(), Name = "Email change tenant " + Marker(), Slug = "email-change-" + Marker(),
            AdminEmail = user.Email, IsActive = true
        };
        var session = NewSession(user.Id);
        provider.GetRequiredService<ApplicationDbContext>().AddRange(user, tenant,
            new TenantMember { Id = Guid.NewGuid(), UserId = user.Id, TenantId = tenant.Id, Role = "Member", IsActive = true },
            session);
        await provider.GetRequiredService<ApplicationDbContext>().SaveChangesAsync();
        return new(user.Id, user.Email, tenant.Id, user.TokenVersion, session.Id);
    }

    private static UserSession NewSession(Guid userId)
    {
        var now = DateTime.UtcNow;
        return new UserSession
        {
            Id = Guid.NewGuid(), UserId = userId, DeviceFingerprint = Guid.NewGuid().ToString("N"), DeviceInfo = "{}",
            RefreshToken = new RefreshTokenHasher().HashToken(Convert.ToBase64String(RandomNumberGenerator.GetBytes(64))),
            IpAddress = "127.0.0.1", UserAgent = "Synthetic email change HTTP acceptance", IsActive = true,
            CreatedAt = now.AddMinutes(-1), UpdatedAt = now, LastUsedAt = now, ExpiresAt = now.AddHours(1)
        };
    }

    private static async Task<Guid> NewSessionAsync(WebApplicationFactory<Program> factory, Guid userId)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        var session = NewSession(userId);
        scope.ServiceProvider.GetRequiredService<ApplicationDbContext>().Add(session);
        await scope.ServiceProvider.GetRequiredService<ApplicationDbContext>().SaveChangesAsync();
        return session.Id;
    }

    private static async Task<HttpClient> ClientAsync(WebApplicationFactory<Program> factory, StepUpEmailCodePostgreSqlHttpTests.Account account) =>
        await StepUpEmailCodePostgreSqlHttpTests.ClientAsync(factory, account, account.SessionId);

    private static async Task<User> UserOfAsync(WebApplicationFactory<Program> factory, Guid userId)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        return await scope.ServiceProvider.GetRequiredService<ApplicationDbContext>().Set<User>().AsNoTracking()
            .SingleAsync(row => row.Id == userId);
    }

    private static async Task<string> EmailOfAsync(WebApplicationFactory<Program> factory, Guid userId) => (await UserOfAsync(factory, userId)).Email;

    private static async Task<User?> UserWithEmailAsync(WebApplicationFactory<Program> factory, string email)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        return await scope.ServiceProvider.GetRequiredService<IUserRepository>().GetByEmailAsync(email);
    }

    private static async Task<int> NotificationCountAsync(WebApplicationFactory<Program> factory, Guid userId, NotificationType type)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        return await scope.ServiceProvider.GetRequiredService<ApplicationDbContext>().Set<Notification>().AsNoTracking()
            .CountAsync(row => row.RecipientId == userId && row.Type == type);
    }

    private static async Task<Notification> NotificationOfAsync(WebApplicationFactory<Program> factory, Guid userId, NotificationType type)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        return await scope.ServiceProvider.GetRequiredService<ApplicationDbContext>().Set<Notification>().AsNoTracking()
            .SingleAsync(row => row.RecipientId == userId && row.Type == type);
    }

    // The address the dispatch sweep would send this row to.
    private static async Task<string?> RecipientOfAsync(WebApplicationFactory<Program> factory, Guid userId, NotificationType type)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        var row = await scope.ServiceProvider.GetRequiredService<ApplicationDbContext>().Set<Notification>().AsNoTracking()
            .SingleAsync(notification => notification.RecipientId == userId && notification.Type == type);
        return await scope.ServiceProvider.GetRequiredService<IRecipientEmailResolver>().ResolveAsync(row);
    }

    private static async Task<string> MailedCodeAsync(WebApplicationFactory<Program> factory, Guid userId)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        var provider = scope.ServiceProvider;
        var row = await NotificationOfAsync(factory, userId, NotificationType.EmailCode);
        // The code is protected at rest; the renderer reads it through the same call.
        var metadata = provider.GetRequiredService<NotificationMetadataProtector>().GetForRendering(row, NotificationType.EmailCode);
        using var document = JsonDocument.Parse(metadata!);
        Assert.Equal("email-change", document.RootElement.GetProperty("purpose").GetString());
        return document.RootElement.GetProperty("code").GetString()!;
    }

    private static async Task<JsonElement> NoticeMetadataAsync(WebApplicationFactory<Program> factory, Guid userId)
    {
        // The notice carries no credential, so its metadata is stored as written.
        var row = await NotificationOfAsync(factory, userId, NotificationType.AccountRecoveryOwnerNotice);
        using var document = JsonDocument.Parse(row.Metadata!);
        return document.RootElement.Clone();
    }

    private static async Task<string?> DetailOfAsync(HttpResponseMessage response)
    {
        using var body = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        return body.RootElement.TryGetProperty("detail", out var detail) ? detail.GetString() : null;
    }

    private static async Task<string?> TitleOfAsync(HttpResponseMessage response)
    {
        using var body = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        return body.RootElement.TryGetProperty("title", out var title) ? title.GetString() : null;
    }
}
