using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using GameGuild.API.Database;
using GameGuild.API.IntegrationTests.Infrastructure;
using GameGuild.Notifications;
using GameGuild.Notifications.Services.Email;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace GameGuild.API.IntegrationTests;

// Where an emailed credential code is actually sent. The dispatch sweep takes the
// recipient from the notification row, and falls back to the account's sign-in address
// when the row names none. The step-up code (#1380) and the email-MFA sign-in code
// (#1152) are both promised to the address the account enrolled for its email factor.
// That address is a copy made at enrollment and does not follow a later change of the
// sign-in address, so the two are not always the same. The account below always has
// two different addresses, the handlers are the real ones, and the recipient is resolved
// by the resolver the sweep uses.
[Collection(ApiPostgreSqlCollection.Name)]
public sealed class EmailFactorCodeRecipientPostgreSqlTests(ApiPostgreSqlFixture fixture)
{
    private const string EnrolledAddress = StepUpEmailCodePostgreSqlHttpTests.EnrolledAddress;

    [Fact]
    public async Task StepUpCode_IsAddressedToTheEnrolledAddress_NotTheSignInAddress()
    {
        using var factory = StepUpEmailCodePostgreSqlHttpTests.CreateFactory(fixture);
        var account = await StepUpEmailCodePostgreSqlHttpTests.SeedAsync(factory, enrolled: true);
        using var client = await StepUpEmailCodePostgreSqlHttpTests.ClientAsync(factory, account, account.SessionId);
        var challenge = await StepUpEmailCodePostgreSqlHttpTests.CreateChallengeAsync(client);

        using var sent = await client.PostAsync(
            $"{StepUpEmailCodePostgreSqlHttpTests.Challenges}/{challenge.ChallengeId}:send-email-code", null);
        Assert.Equal(HttpStatusCode.OK, sent.StatusCode);

        var address = await StepUpEmailCodePostgreSqlHttpTests.AddressTheDispatcherWillSendToAsync(factory, account.UserId);
        Assert.Equal(EnrolledAddress, address);
        Assert.NotEqual(account.Email, address);
    }

    [Fact]
    public async Task SignInChallengeCode_IsAddressedToTheEnrolledAddress_NotTheSignInAddress()
    {
        using var factory = StepUpEmailCodePostgreSqlHttpTests.CreateFactory(fixture);
        var account = await StepUpEmailCodePostgreSqlHttpTests.SeedAsync(factory, enrolled: true);
        using var client = factory.CreateClient();

        // The endpoint tells the caller which address it used, masked: the enrolled one.
        using var sent = await client.PostAsJsonAsync("/v1/auth/mfa/email:challenge", new { userId = account.UserId });
        Assert.Equal(HttpStatusCode.OK, sent.StatusCode);
        using var body = JsonDocument.Parse(await sent.Content.ReadAsStringAsync());
        Assert.Equal("e***@example.test", body.RootElement.GetProperty("emailMasked").GetString());

        var address = await StepUpEmailCodePostgreSqlHttpTests.AddressTheDispatcherWillSendToAsync(factory, account.UserId);
        Assert.Equal(EnrolledAddress, address);
        Assert.NotEqual(account.Email, address);
    }

    [Fact]
    public async Task WithoutAnEnrolledAddress_NoCodeIsQueued()
    {
        // The control for the two tests above: an account without the factor queues
        // nothing, so the address they resolve cannot be a leftover from another account.
        using var factory = StepUpEmailCodePostgreSqlHttpTests.CreateFactory(fixture);
        var account = await StepUpEmailCodePostgreSqlHttpTests.SeedAsync(factory, enrolled: false);
        using var client = factory.CreateClient();

        using var sent = await client.PostAsJsonAsync("/v1/auth/mfa/email:challenge", new { userId = account.UserId });

        Assert.Equal(HttpStatusCode.BadRequest, sent.StatusCode);
        await using var read = factory.Services.CreateAsyncScope();
        Assert.Equal(0, await read.ServiceProvider.GetRequiredService<ApplicationDbContext>()
            .Set<Notification>().CountAsync(row => row.RecipientId == account.UserId));
    }
}
