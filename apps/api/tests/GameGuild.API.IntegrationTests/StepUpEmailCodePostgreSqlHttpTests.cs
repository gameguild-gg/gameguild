using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text.Json;
using System.Text.Json.Serialization;
using GameGuild.API.Database;
using GameGuild.API.IntegrationTests.Infrastructure;
using GameGuild.Configuration.ApplicationLayer;
using GameGuild.Email;
using GameGuild.Identity.Authentication;
using GameGuild.Identity.Tenants;
using GameGuild.Identity.Users;
using GameGuild.Notifications;
using GameGuild.Notifications.Services.Email;
using GameGuild.Notifications.Services.Email.Renderers;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Options;

namespace GameGuild.API.IntegrationTests;

// The email step-up factor end to end (#1380): actual host DI, JWT validation, actor
// middleware, PostgreSQL, the distributed cache, the challenge's durable verification
// budget and the durable notification the code travels in. No factor, handler, store or
// repository replacements. The code is read from that notification, where the email
// provider would take it from.
[Collection(ApiPostgreSqlCollection.Name)]
public sealed class StepUpEmailCodePostgreSqlHttpTests(ApiPostgreSqlFixture fixture)
{
    internal const string EnrolledAddress = "enrolled@example.test";
    internal const string Challenges = "/v1/auth/step-up/challenges";
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() }
    };

    [Fact]
    public async Task EnrolledAccount_ReceivesAChallengeBoundCodeThatVerifiesOnceAndQueuesADurableEmail()
    {
        using var factory = CreateFactory();
        var account = await SeedAsync(factory, enrolled: true);
        using var client = await ClientAsync(factory, account, account.SessionId);
        var challenge = await CreateChallengeAsync(client);

        using var sent = await client.PostAsync($"{Challenges}/{challenge.ChallengeId}:send-email-code", null);
        Assert.Equal(HttpStatusCode.OK, sent.StatusCode);
        var sentBody = await sent.Content.ReadFromJsonAsync<StepUpEmailCodeResponse>(JsonOptions);
        Assert.NotNull(sentBody);
        Assert.Equal("e***@example.test", sentBody.EmailMasked);
        Assert.Equal(600, sentBody.ExpiresInSeconds);

        var code = await ReadQueuedCodeAsync(factory, account.UserId);
        Assert.Matches("^[0-9]{6}$", code);

        // The real renderer turns the queued row into the email the provider would send:
        // a code for the change the account asked for — not a sign-in code.
        var email = await RenderQueuedEmailAsync(factory, account.UserId);
        // The renderer leaves the address empty. The dispatcher fills it with the address
        // it resolves for the row, and that has to be the enrolled one, not the sign-in one.
        Assert.Empty(email.ToEmail);
        Assert.Equal(EnrolledAddress, await AddressTheDispatcherWillSendToAsync(factory, account.UserId));
        Assert.Equal("Confirm your change", email.Subject);
        Assert.Contains(code, email.PlainTextContent);
        Assert.Contains("confirm the change you just asked for", email.PlainTextContent);
        Assert.DoesNotContain("sign in", email.PlainTextContent);

        using var verified = await client.PostAsJsonAsync(
            $"{Challenges}/{challenge.ChallengeId}:verify", new VerifyStepUpChallengeRequest(MfaMethod.Email, code), JsonOptions);
        Assert.Equal(HttpStatusCode.OK, verified.StatusCode);
        var receipt = await verified.Content.ReadFromJsonAsync<StepUpReceiptResponse>(JsonOptions);
        Assert.NotNull(receipt);
        Assert.False(string.IsNullOrWhiteSpace(receipt.Receipt));

        using var replay = await client.PostAsJsonAsync(
            $"{Challenges}/{challenge.ChallengeId}:verify", new VerifyStepUpChallengeRequest(MfaMethod.Email, code), JsonOptions);
        Assert.Equal(HttpStatusCode.Conflict, replay.StatusCode);

        await using var read = factory.Services.CreateAsyncScope();
        var db = read.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var completed = await db.Set<StepUpChallenge>().AsNoTracking().SingleAsync(row => row.Id == challenge.ChallengeId);
        Assert.Equal(MfaMethod.Email, completed.VerificationMethod);
        Assert.Equal(1, completed.VerificationAttempts);
        Assert.NotNull(completed.VerifiedAt);
        Assert.Equal(
            Convert.ToHexString(SHA256.HashData(System.Text.Encoding.UTF8.GetBytes(receipt.Receipt))).ToLowerInvariant(),
            completed.ReceiptHash);
    }

    [Fact]
    public async Task SecondRequestInsideTheResendWindow_IsThrottledAndQueuesNothingMore()
    {
        using var factory = CreateFactory();
        var account = await SeedAsync(factory, enrolled: true);
        using var client = await ClientAsync(factory, account, account.SessionId);
        var challenge = await CreateChallengeAsync(client);

        using var first = await client.PostAsync($"{Challenges}/{challenge.ChallengeId}:send-email-code", null);
        Assert.Equal(HttpStatusCode.OK, first.StatusCode);
        using var second = await client.PostAsync($"{Challenges}/{challenge.ChallengeId}:send-email-code", null);

        Assert.Equal((HttpStatusCode)429, second.StatusCode);
        Assert.True(second.Headers.TryGetValues("Retry-After", out var retryAfter), "the client is told how long to wait");
        Assert.Equal("60", Assert.Single(retryAfter));
        await using var read = factory.Services.CreateAsyncScope();
        var db = read.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        Assert.Equal(1, await db.Set<Notification>().CountAsync(row =>
            row.RecipientId == account.UserId && row.Type == NotificationType.EmailCode));
    }

    [Fact]
    public async Task ConcurrentRequestsForOneChallenge_QueueASingleEmail()
    {
        // The resend check and the code write are separate cache operations. Without a
        // per-challenge lock two simultaneous requests can both pass the check and queue
        // two emails, the first carrying a code the second overwrote.
        using var factory = CreateFactory();
        var account = await SeedAsync(factory, enrolled: true);
        using var client = await ClientAsync(factory, account, account.SessionId);
        var challenge = await CreateChallengeAsync(client);

        var responses = await Task.WhenAll(
            client.PostAsync($"{Challenges}/{challenge.ChallengeId}:send-email-code", null),
            client.PostAsync($"{Challenges}/{challenge.ChallengeId}:send-email-code", null));

        Assert.Equal(
            [HttpStatusCode.OK, (HttpStatusCode)429],
            responses.Select(response => response.StatusCode).OrderBy(status => status).ToArray());
        await using var read = factory.Services.CreateAsyncScope();
        var db = read.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        Assert.Equal(1, await db.Set<Notification>().CountAsync(row =>
            row.RecipientId == account.UserId && row.Type == NotificationType.EmailCode));
    }

    [Fact]
    public async Task AccountWithoutTheEmailFactor_IsRefusedAndQueuesNothing()
    {
        using var factory = CreateFactory();
        var account = await SeedAsync(factory, enrolled: false);
        using var client = await ClientAsync(factory, account, account.SessionId);
        var challenge = await CreateChallengeAsync(client);

        using var sent = await client.PostAsync($"{Challenges}/{challenge.ChallengeId}:send-email-code", null);

        Assert.Equal(HttpStatusCode.Conflict, sent.StatusCode);
        await using var read = factory.Services.CreateAsyncScope();
        var db = read.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        Assert.Equal(0, await db.Set<Notification>().CountAsync(row => row.RecipientId == account.UserId));
    }

    [Fact]
    public async Task ACodeCannotVerifyAnotherChallenge_EvenForTheSameAccount()
    {
        using var factory = CreateFactory();
        var account = await SeedAsync(factory, enrolled: true);
        using var client = await ClientAsync(factory, account, account.SessionId);
        var issued = await CreateChallengeAsync(client);
        var other = await CreateChallengeAsync(client);
        using var sent = await client.PostAsync($"{Challenges}/{issued.ChallengeId}:send-email-code", null);
        Assert.Equal(HttpStatusCode.OK, sent.StatusCode);
        var code = await ReadQueuedCodeAsync(factory, account.UserId);

        using var wrongChallenge = await client.PostAsJsonAsync(
            $"{Challenges}/{other.ChallengeId}:verify", new VerifyStepUpChallengeRequest(MfaMethod.Email, code), JsonOptions);
        Assert.Equal(HttpStatusCode.BadRequest, wrongChallenge.StatusCode);

        using var rightChallenge = await client.PostAsJsonAsync(
            $"{Challenges}/{issued.ChallengeId}:verify", new VerifyStepUpChallengeRequest(MfaMethod.Email, code), JsonOptions);
        Assert.Equal(HttpStatusCode.OK, rightChallenge.StatusCode);
    }

    [Fact]
    public async Task SignedInWithoutASession_IsRefusedBeforeAnythingIsSent()
    {
        // Step-up is bound to a session. A valid token that carries none must be refused
        // outright — not answered with a server fault, as a route smoke guard once caught here.
        using var factory = CreateFactory();
        var account = await SeedAsync(factory, enrolled: true);
        using var client = await ClientAsync(factory, account, null);

        using var sent = await client.PostAsync($"{Challenges}/{Guid.NewGuid()}:send-email-code", null);

        Assert.Equal(HttpStatusCode.Unauthorized, sent.StatusCode);
    }

    [Fact]
    public async Task StepUpRequiredResponse_OffersEmailToAnEnrolledAccount_AndNotToOthers()
    {
        using var factory = CreateFactory();
        var enrolled = await SeedAsync(factory, enrolled: true);
        using var enrolledClient = await ClientAsync(factory, enrolled, enrolled.SessionId);
        var notEnrolled = await SeedAsync(factory, enrolled: false);
        using var notEnrolledClient = await ClientAsync(factory, notEnrolled, notEnrolled.SessionId);

        using var offered = await enrolledClient.PostAsJsonAsync("/v1/auth/trusted-devices", new TrustDeviceRequest { DeviceName = "Synthetic device" });
        using var withheld = await notEnrolledClient.PostAsJsonAsync("/v1/auth/trusted-devices", new TrustDeviceRequest { DeviceName = "Synthetic device" });

        Assert.Equal(HttpStatusCode.Locked, offered.StatusCode);
        var offeredBody = await offered.Content.ReadFromJsonAsync<StepUpAuthenticationRequiredResponse>(JsonOptions);
        Assert.NotNull(offeredBody);
        Assert.Equal(["Email"], offeredBody.AvailableMethods);
        Assert.Equal(HttpStatusCode.Locked, withheld.StatusCode);
        var withheldBody = await withheld.Content.ReadFromJsonAsync<StepUpAuthenticationRequiredResponse>(JsonOptions);
        Assert.NotNull(withheldBody);
        Assert.Empty(withheldBody.AvailableMethods);
    }

    private WebApplicationFactory<Program> CreateFactory() => CreateFactory(fixture);

    // Actual host DI and PostgreSQL: no factor, handler, store or publisher is replaced,
    // so the real code handler writes the row a test then reads back.
    internal static WebApplicationFactory<Program> CreateFactory(ApiPostgreSqlFixture fixture) => fixture.CreateFactory(builder => builder.ConfigureTestServices(services =>
    {
        services.PostConfigure<AuthenticationOptions>(options =>
        {
            options.DefaultScheme = JwtBearerDefaults.AuthenticationScheme;
            options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
            options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
        });
        services.PostConfigure<MfaOptions>(options => { options.Enabled = true; options.RequireMfaByDefault = false; });
        services.RemoveAll<MfaOptions>();
        services.AddSingleton(provider => provider.GetRequiredService<IOptions<MfaOptions>>().Value);
    }));

    internal static async Task<StepUpChallengeResponse> CreateChallengeAsync(HttpClient client)
    {
        using var response = await client.PostAsJsonAsync(Challenges, new CreateStepUpChallengeRequest(
            "trust-device", "current-session",
            Convert.ToHexString(SHA256.HashData(System.Text.Encoding.UTF8.GetBytes("Synthetic device"))).ToLowerInvariant()));
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var challenge = await response.Content.ReadFromJsonAsync<StepUpChallengeResponse>(JsonOptions);
        Assert.NotNull(challenge);
        Assert.NotEqual(Guid.Empty, challenge.ChallengeId);
        return challenge;
    }

    private static async Task<string> ReadQueuedCodeAsync(WebApplicationFactory<Program> factory, Guid userId)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        var provider = scope.ServiceProvider;
        var db = provider.GetRequiredService<ApplicationDbContext>();
        var queued = await db.Set<Notification>().AsNoTracking().SingleAsync(row =>
            row.RecipientId == userId && row.Type == NotificationType.EmailCode);
        Assert.Equal(NotificationChannel.Email, queued.Channel);
        // The code is protected at rest; the renderer reads it through the same call.
        var metadata = provider.GetRequiredService<NotificationMetadataProtector>()
            .GetForRendering(queued, NotificationType.EmailCode);
        Assert.NotNull(metadata);
        using var document = JsonDocument.Parse(metadata!);
        Assert.Equal("step-up", document.RootElement.GetProperty("purpose").GetString());
        Assert.Equal(EnrolledAddress, document.RootElement.GetProperty("email").GetString());
        return document.RootElement.GetProperty("code").GetString()!;
    }

    private static async Task<EmailMessage> RenderQueuedEmailAsync(WebApplicationFactory<Program> factory, Guid userId)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        var provider = scope.ServiceProvider;
        var db = provider.GetRequiredService<ApplicationDbContext>();
        var queued = await db.Set<Notification>().AsNoTracking().SingleAsync(row =>
            row.RecipientId == userId && row.Type == NotificationType.EmailCode);
        var renderer = ActivatorUtilities.CreateInstance<EmailCodeRenderer>(provider);
        var email = await renderer.RenderAsync(queued);
        Assert.NotNull(email);
        return email;
    }

    // The address the dispatch sweep finally sends to, resolved by the resolver it uses.
    internal static async Task<string?> AddressTheDispatcherWillSendToAsync(WebApplicationFactory<Program> factory, Guid userId)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        var queued = await scope.ServiceProvider.GetRequiredService<ApplicationDbContext>()
            .Set<Notification>().AsNoTracking()
            .SingleAsync(row => row.RecipientId == userId && row.Type == NotificationType.EmailCode);
        return await scope.ServiceProvider.GetRequiredService<IRecipientEmailResolver>().ResolveAsync(queued);
    }

    internal static async Task<HttpClient> ClientAsync(WebApplicationFactory<Program> factory, Account account, Guid? session)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        var provider = scope.ServiceProvider;
        var jwt = provider.GetRequiredService<IJwtTokenService>();
        // Without a session the token is still a valid sign-in — just not bound to one.
        var token = session.HasValue
            ? await jwt.GenerateAccessTokenAsync(
                account.UserId, account.Email, [], account.TenantId, account.TokenVersion, DateTimeOffset.UtcNow, session.Value)
            : await jwt.GenerateAccessTokenAsync(
                account.UserId, account.Email, [], account.TenantId, account.TokenVersion, DateTimeOffset.UtcNow);
        var client = factory.CreateClient();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        client.DefaultRequestHeaders.Add("X-Tenant-Id", account.TenantId.ToString());
        return client;
    }

    // The sign-in address is a fresh address every time and the enrolled one is fixed,
    // so the two always differ: a code meant for the enrolled one can be told apart from
    // one that went to the sign-in address by mistake.
    internal static async Task<Account> SeedAsync(WebApplicationFactory<Program> factory, bool enrolled)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        var provider = scope.ServiceProvider;
        var db = provider.GetRequiredService<ApplicationDbContext>();
        var marker = Guid.NewGuid().ToString("N");
        var user = User.Create(marker + "@example.test", "Synthetic email step-up account");
        user.Username = marker;
        var tenant = new Tenant
        {
            Id = Guid.NewGuid(), Name = "Email step-up tenant " + marker, Slug = "email-step-up-" + marker,
            AdminEmail = user.Email, IsActive = true
        };
        var now = DateTime.UtcNow;
        var session = new UserSession
        {
            Id = Guid.NewGuid(), UserId = user.Id, DeviceFingerprint = Guid.NewGuid().ToString("N"), DeviceInfo = "{}",
            RefreshToken = new RefreshTokenHasher().HashToken(Convert.ToBase64String(RandomNumberGenerator.GetBytes(64))),
            IpAddress = "127.0.0.1", UserAgent = "Synthetic email step-up HTTP acceptance", IsActive = true,
            CreatedAt = now.AddMinutes(-1), UpdatedAt = now, LastUsedAt = now, ExpiresAt = now.AddHours(1)
        };
        // The enrolled address differs from the sign-in address on purpose: the
        // code must travel to the one the account verified for its email factor.
        db.AddRange(user, tenant,
            new TenantMember { Id = Guid.NewGuid(), UserId = user.Id, TenantId = tenant.Id, Role = "Member", IsActive = true },
            session,
            new UserMfaConfiguration
            {
                Id = Guid.NewGuid(), UserId = user.Id, IsEnabled = true, IsSetupComplete = true,
                EmailMfaAddress = enrolled ? EnrolledAddress : null, CreatedAt = now, UpdatedAt = now
            });
        await db.SaveChangesAsync();
        return new(user.Id, user.Email, tenant.Id, user.TokenVersion, session.Id);
    }

    internal sealed record Account(Guid UserId, string Email, Guid TenantId, int TokenVersion, Guid SessionId);
}
