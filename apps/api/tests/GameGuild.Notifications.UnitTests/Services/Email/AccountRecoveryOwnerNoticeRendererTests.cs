using System.Text.Json;
using FluentAssertions;
using GameGuild.Notifications.Services.Email;
using GameGuild.Notifications.Services.Email.Renderers;
using Microsoft.Extensions.Configuration;
using Xunit;

namespace GameGuild.Notifications.UnitTests.Services.Email;

/// <summary>
///     The account-owner notice: a delegated recovery (issue #1145), and a sign-in email
///     change in progress (#1380, part D.3). Both go to whoever reads the owner's mailbox,
///     and both have to say what to do when the request was not theirs.
/// </summary>
public sealed class AccountRecoveryOwnerNoticeRendererTests
{
    private static readonly Guid UserId = Guid.NewGuid();
    private static readonly IEmailFooterService NoFooter = new EmailFooterService(
        new UnsubscribeTokenService(new Microsoft.AspNetCore.DataProtection.EphemeralDataProtectionProvider()),
        new ConfigurationBuilder().AddInMemoryCollection(
            new Dictionary<string, string?> { ["App:BaseUrl"] = "https://app.example.com" }).Build());

    private static Notification Notice(object metadata) =>
        Notification.Create(
            UserId,
            NotificationType.AccountRecoveryOwnerNotice,
            NotificationChannel.Email,
            "Title",
            "Message",
            metadata: JsonSerializer.Serialize(metadata));

    private static AccountRecoveryOwnerNoticeRenderer CreateRenderer() => new(NoFooter,
        new ConfigurationBuilder().AddInMemoryCollection(
            new Dictionary<string, string?> { ["App:BaseUrl"] = "https://app.example.com" }).Build());

    [Fact]
    public void Type_Is_AccountRecoveryOwnerNotice()
    {
        CreateRenderer().Type.Should().Be(NotificationType.AccountRecoveryOwnerNotice);
    }

    [Fact]
    public async Task RecoveryNotice_StillDescribesTheRecoveryAndItsWindow()
    {
        var message = await CreateRenderer().RenderAsync(Notice(new
        {
            ownerEmail = "owner@example.invalid", windowStart = "2026-11-28 12:00", windowEnd = "2026-11-28 13:00"
        }));

        message!.Subject.Should().Be("Account recovery requested");
        message.PlainTextContent.Should().Contain("delegated account recovery")
            .And.Contain("2026-11-28 12:00 (UTC) until 2026-11-28 13:00 (UTC)")
            .And.Contain("https://app.example.com/auth/account-recovery/cancel");
        // The renderer names no recipient: the sweep fills in the address named on the row.
        message.ToEmail.Should().BeEmpty();
        message.ToName.Should().Be("owner@example.invalid");
    }

    [Fact]
    public async Task EmailChangeNotice_SaysWhatIsHappening_WhatItDoesNotChange_AndWhatCancelsIt()
    {
        var message = await CreateRenderer().RenderAsync(Notice(new
        {
            notice = "email-change",
            ownerEmail = "owner@example.invalid",
            newEmailMasked = "n***@example.test",
            expiresAt = "2026-11-28T12:10:00+00:00"
        }));

        message!.Subject.Should().Be("Your sign-in email is being changed");
        message.ToEmail.Should().BeEmpty("the dispatch sweep fills in the address named on the row");
        message.PlainTextContent.Should().Contain("change the sign-in email of your GameGuild account")
            .And.Contain("starts with n***@example.test")
            .And.Contain("Nothing changes unless the request is confirmed")
            .And.Contain("2026-11-28 12:10:00 UTC")
            .And.Contain("reset your password")
            .And.NotContain("new@example.test", "the notice has no need to spell out the new address");
        message.HtmlContent.Should().Contain("<strong>n***@example.test</strong>").And.Contain("reset your password");
    }

    [Fact]
    public async Task EmailChangeNotice_WithoutAnOwnerAddress_IsNotRendered()
    {
        var notification = Notice(new { notice = "email-change", newEmailMasked = "n***@example.test" });

        await Assert.ThrowsAsync<InvalidOperationException>(() => CreateRenderer().RenderAsync(notification));
    }
}
