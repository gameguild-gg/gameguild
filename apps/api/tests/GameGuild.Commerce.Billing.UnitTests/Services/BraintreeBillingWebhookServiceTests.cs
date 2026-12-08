using FluentAssertions;
using GameGuild.Commerce.Subscriptions;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;
using Xunit;

namespace GameGuild.Commerce.Billing.UnitTests.Services;

public class BraintreeBillingWebhookServiceTests
{
    private static BraintreeWebhookNotification ChargedNotification() => new()
    {
        Kind = "subscription_charged_successfully",
        TimestampUtc = new DateTime(2026, 10, 31, 9, 30, 0, DateTimeKind.Utc),
        SubscriptionId = "sub_7j8k9l",
        SubscriptionStatus = "active",
        TransactionId = "txn_5f6g7h",
        TransactionStatus = "submitted_for_settlement",
        Amount = 29.00m,
        CurrencyIsoCode = "USD"
    };

    [Fact]
    public async Task ProcessBraintreeWebhookAsync_Should_Reject_Failed_Verification_Without_Inbox_Row()
    {
        // Braintree verifies FIRST (issue #408): nothing about an unauthenticated delivery
        // may touch the inbox — there is no trustworthy identity before the signature check.
        var repository = new Mock<IBillingWebhookRepository>();
        var verification = new Mock<IBraintreeWebhookVerificationService>();
        verification
            .Setup(v => v.Verify(It.IsAny<string>(), It.IsAny<string>()))
            .Returns(BraintreeWebhookVerificationResult.Failed("Signature digest mismatch"));

        var service = CreateService(repository, verification.Object);

        var result = await service.ProcessBraintreeWebhookAsync("key|bad", "cGF5bG9hZA==", CancellationToken.None);

        result.Processed.Should().BeFalse();
        result.RequiresRetry.Should().BeFalse("a failed signature is never retried");
        repository.Verify(r => r.CreateAsync(It.IsAny<BillingWebhookEvent>(), It.IsAny<CancellationToken>()), Times.Never);
        repository.Verify(r => r.GetByExternalEventIdAsync(It.IsAny<string>(), It.IsAny<string>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task ProcessBraintreeWebhookAsync_Should_Return_AlreadyProcessed_For_Duplicate()
    {
        var notification = ChargedNotification();
        var eventId = BraintreeBillingWebhookService.DeriveEventId(notification);
        var repository = new Mock<IBillingWebhookRepository>();
        repository
            .Setup(r => r.GetByExternalEventIdAsync(eventId, PaymentProviders.Braintree, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new BillingWebhookEvent
            {
                ExternalEventId = eventId,
                Provider = PaymentProviders.Braintree,
                IsProcessed = true,
                ProcessedAt = DateTime.UtcNow
            });

        var service = CreateService(repository, Verified(notification));

        var result = await service.ProcessBraintreeWebhookAsync("sig", "payload", CancellationToken.None);

        result.WasAlreadyProcessed.Should().BeTrue();
        repository.Verify(r => r.UpdateAsync(It.IsAny<BillingWebhookEvent>(), It.IsAny<CancellationToken>()), Times.Never,
            "a completed duplicate is acknowledged without reprocessing");
    }

    [Fact]
    public async Task ProcessBraintreeWebhookAsync_Should_Process_Verified_Delivery_And_Mark_Row()
    {
        var notification = ChargedNotification();
        var eventId = BraintreeBillingWebhookService.DeriveEventId(notification);
        var repository = new Mock<IBillingWebhookRepository>();
        repository
            .Setup(r => r.GetByExternalEventIdAsync(eventId, PaymentProviders.Braintree, It.IsAny<CancellationToken>()))
            .ReturnsAsync((BillingWebhookEvent?)null);
        repository
            .Setup(r => r.UpdateAsync(It.IsAny<BillingWebhookEvent>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((BillingWebhookEvent e, CancellationToken _) => e);

        BillingWebhookEvent? stored = null;
        repository
            .Setup(r => r.CreateAsync(It.IsAny<BillingWebhookEvent>(), It.IsAny<CancellationToken>()))
            .Callback<BillingWebhookEvent, CancellationToken>((e, _) => stored = e)
            .ReturnsAsync((BillingWebhookEvent e, CancellationToken _) => e);

        var service = CreateService(repository, Verified(notification));

        var result = await service.ProcessBraintreeWebhookAsync("sig", "payload", CancellationToken.None);

        result.Processed.Should().BeTrue();
        result.EventId.Should().Be(eventId);
        stored.Should().NotBeNull();
        stored!.Provider.Should().Be(PaymentProviders.Braintree);
        stored.EventType.Should().Be("subscription_charged_successfully");
        stored.IsSignatureVerified.Should().BeTrue("the delivery was authenticated before the row existed");
        stored.IsProcessed.Should().BeTrue();
        stored.Payload.Should().StartWith("{").And.Contain("subscription_charged_successfully",
            "the stored payload is the JSON routing projection, never the raw provider body");
    }

    [Fact]
    public async Task ProcessBraintreeWebhookAsync_Should_Reprocess_PreviouslyFailed_Redelivery()
    {
        var notification = ChargedNotification();
        var eventId = BraintreeBillingWebhookService.DeriveEventId(notification);
        var failedRow = new BillingWebhookEvent { ExternalEventId = eventId, Provider = PaymentProviders.Braintree, ProcessingAttempts = 1 };
        failedRow.MarkAsFailed("transient downstream failure");

        var repository = new Mock<IBillingWebhookRepository>();
        repository
            .Setup(r => r.GetByExternalEventIdAsync(eventId, PaymentProviders.Braintree, It.IsAny<CancellationToken>()))
            .ReturnsAsync(failedRow);
        repository
            .Setup(r => r.UpdateAsync(It.IsAny<BillingWebhookEvent>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((BillingWebhookEvent e, CancellationToken _) => e);

        var service = CreateService(repository, Verified(notification));

        var result = await service.ProcessBraintreeWebhookAsync("sig", "payload", CancellationToken.None);

        result.Processed.Should().BeTrue();
        result.WasAlreadyProcessed.Should().BeFalse();
        failedRow.IsProcessed.Should().BeTrue();
        failedRow.ProcessingAttempts.Should().Be(2, "the redelivery reuses the existing row as its next attempt");
        repository.Verify(r => r.CreateAsync(It.IsAny<BillingWebhookEvent>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task ProcessBraintreeWebhookAsync_Should_Handle_Unknown_Kind_Gracefully()
    {
        var notification = new BraintreeWebhookNotification { Kind = "account_updated" };
        var repository = new Mock<IBillingWebhookRepository>();
        repository
            .Setup(r => r.GetByExternalEventIdAsync(It.IsAny<string>(), PaymentProviders.Braintree, It.IsAny<CancellationToken>()))
            .ReturnsAsync((BillingWebhookEvent?)null);
        repository
            .Setup(r => r.CreateAsync(It.IsAny<BillingWebhookEvent>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((BillingWebhookEvent e, CancellationToken _) => e);
        repository
            .Setup(r => r.UpdateAsync(It.IsAny<BillingWebhookEvent>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((BillingWebhookEvent e, CancellationToken _) => e);

        var service = CreateService(repository, Verified(notification));

        var result = await service.ProcessBraintreeWebhookAsync("sig", "payload", CancellationToken.None);

        result.Processed.Should().BeTrue("unknown event kinds are acknowledged for audit without failing delivery");
    }

    [Fact]
    public void DeriveEventId_Should_Be_Deterministic_Across_Identical_Deliveries()
    {
        var notification = ChargedNotification();

        BraintreeBillingWebhookService.DeriveEventId(notification)
            .Should().Be(BraintreeBillingWebhookService.DeriveEventId(ChargedNotification()));
    }

    [Fact]
    public void MinimizePayload_RoundTrips_Through_ParseMinimizedPayload()
    {
        var notification = ChargedNotification();

        var minimized = BraintreeBillingWebhookService.MinimizePayload(notification);
        var restored = BraintreeBillingWebhookService.ParseMinimizedPayload(minimized);

        restored.Should().NotBeNull();
        restored!.Kind.Should().Be(notification.Kind);
        restored.SubscriptionId.Should().Be(notification.SubscriptionId);
        restored.TransactionId.Should().Be(notification.TransactionId);
        restored.Amount.Should().Be(notification.Amount);
        restored.CurrencyIsoCode.Should().Be(notification.CurrencyIsoCode);
    }

    // MinimizePayload stores TimestampUtc as the round-trip form of a UTC instant. Read back
    // with a culture-default parse, the trailing "Z" becomes local time and the instant shifts
    // by the host offset. The round-trip test above therefore passes on a UTC host when the
    // read regresses. The tests below assert the kind as well as the ticks, so they fail on
    // any host (issue #1474).
    [Fact]
    public void ParseMinimizedPayload_Should_Read_The_Stored_Timestamp_As_Utc_On_Any_Host()
    {
        var notification = ChargedNotification();

        var restored = BraintreeBillingWebhookService.ParseMinimizedPayload(
            BraintreeBillingWebhookService.MinimizePayload(notification));

        restored.Should().NotBeNull();
        restored!.TimestampUtc.Should().NotBeNull();
        restored.TimestampUtc!.Value.Ticks.Should().Be(notification.TimestampUtc!.Value.Ticks);
        restored.TimestampUtc.Value.Kind.Should().Be(DateTimeKind.Utc);
    }

    [Theory]
    [InlineData("{\"kind\":\"subscription_charged_successfully\",\"timestampUtc\":\"2026-12-06T15:00:00Z\"}")]
    [InlineData("{\"kind\":\"subscription_charged_successfully\",\"timestampUtc\":\"2026-12-06T17:00:00+02:00\"}")]
    [InlineData("{\"kind\":\"subscription_charged_successfully\",\"timestampUtc\":\"2026-12-06T15:00:00\"}")]
    public void ParseMinimizedPayload_Should_Read_Every_Timestamp_Form_As_The_Same_Utc_Instant(string payload)
    {
        var restored = BraintreeBillingWebhookService.ParseMinimizedPayload(payload);

        restored.Should().NotBeNull();
        restored!.TimestampUtc.Should().NotBeNull();
        restored.TimestampUtc!.Value.Ticks.Should().Be(new DateTime(2026, 12, 6, 15, 0, 0, DateTimeKind.Utc).Ticks);
        restored.TimestampUtc.Value.Kind.Should().Be(DateTimeKind.Utc);
    }

    [Theory]
    [InlineData("{}")]
    [InlineData("{\"kind\":\"subscription_charged_successfully\",\"timestampUtc\":null}")]
    [InlineData("{\"kind\":\"subscription_charged_successfully\",\"timestampUtc\":1765027200}")]
    [InlineData("{\"kind\":\"subscription_charged_successfully\",\"timestampUtc\":\"not-an-instant\"}")]
    public void ParseMinimizedPayload_Should_Leave_A_Missing_Or_Malformed_Timestamp_Null(string payload)
    {
        var restored = BraintreeBillingWebhookService.ParseMinimizedPayload(payload);

        restored.Should().NotBeNull();
        restored!.TimestampUtc.Should().BeNull();
    }

    [Fact]
    public async Task ReplayBraintreeWebhookAsync_Should_Refuse_Unverified_Rows()
    {
        var unverifiedRow = new BillingWebhookEvent
        {
            ExternalEventId = "evt",
            Provider = PaymentProviders.Braintree,
            EventType = "subscription_charged_successfully",
            Payload = "{}"
        };
        unverifiedRow.MarkAsFailed("imported without verification");

        var repository = new Mock<IBillingWebhookRepository>();
        repository
            .Setup(r => r.UpdateAsync(It.IsAny<BillingWebhookEvent>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((BillingWebhookEvent e, CancellationToken _) => e);

        var service = CreateService(repository, Mock.Of<IBraintreeWebhookVerificationService>());

        var result = await service.ReplayBraintreeWebhookAsync(unverifiedRow, CancellationToken.None);

        result.Processed.Should().BeFalse();
        result.RequiresRetry.Should().BeFalse();
        unverifiedRow.IsProcessed.Should().BeFalse();
    }

    [Fact]
    public async Task ReplayBraintreeWebhookAsync_Should_Route_Verified_Row_From_Stored_Projection()
    {
        var notification = ChargedNotification();
        var row = new BillingWebhookEvent
        {
            ExternalEventId = BraintreeBillingWebhookService.DeriveEventId(notification),
            Provider = PaymentProviders.Braintree,
            EventType = notification.Kind,
            Payload = BraintreeBillingWebhookService.MinimizePayload(notification)
        };
        row.MarkSignatureVerified();

        var repository = new Mock<IBillingWebhookRepository>();
        repository
            .Setup(r => r.UpdateAsync(It.IsAny<BillingWebhookEvent>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((BillingWebhookEvent e, CancellationToken _) => e);

        var service = CreateService(repository, Mock.Of<IBraintreeWebhookVerificationService>());

        var result = await service.ReplayBraintreeWebhookAsync(row, CancellationToken.None);

        result.Processed.Should().BeTrue();
        row.IsProcessed.Should().BeTrue();
    }

    [Fact]
    public async Task ReplayBraintreeWebhookAsync_Should_Record_The_Payment_At_The_Stored_Utc_Instant()
    {
        var notification = ChargedNotification();
        var row = new BillingWebhookEvent
        {
            ExternalEventId = BraintreeBillingWebhookService.DeriveEventId(notification),
            Provider = PaymentProviders.Braintree,
            EventType = notification.Kind,
            Payload = BraintreeBillingWebhookService.MinimizePayload(notification)
        };
        row.MarkSignatureVerified();

        var repository = new Mock<IBillingWebhookRepository>();
        repository
            .Setup(r => r.UpdateAsync(It.IsAny<BillingWebhookEvent>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((BillingWebhookEvent e, CancellationToken _) => e);

        var subscription = new Subscription(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), BillingCycle.Monthly, new Money(10m, "USD"), DateTime.UtcNow);
        var query = new Mock<ISubscriptionQueryService>();
        query.Setup(q => q.GetByExternalIdAsync(notification.SubscriptionId!, It.IsAny<CancellationToken>())).ReturnsAsync(subscription);
        var billing = new Mock<ISubscriptionBillingService>();

        var service = new BraintreeBillingWebhookService(
            repository.Object,
            Mock.Of<IBraintreeWebhookVerificationService>(),
            NullLogger<BraintreeBillingWebhookService>.Instance,
            Mock.Of<ISubscriptionLifecycleService>(),
            query.Object,
            billing.Object,
            Mock.Of<ISubscriptionExternalIdService>());

        var result = await service.ReplayBraintreeWebhookAsync(row, CancellationToken.None);

        result.Processed.Should().BeTrue();
        var paidAt = notification.TimestampUtc!.Value;
        billing.Verify(
            b => b.RecordPaymentAsync(
                subscription.Id,
                notification.Amount!.Value,
                notification.CurrencyIsoCode!,
                It.Is<DateTime>(at => at.Ticks == paidAt.Ticks && at.Kind == DateTimeKind.Utc),
                It.IsAny<CancellationToken>()),
            Times.Once);
    }

    private static IBraintreeWebhookVerificationService Verified(BraintreeWebhookNotification notification)
    {
        var verification = new Mock<IBraintreeWebhookVerificationService>();
        verification
            .Setup(v => v.Verify(It.IsAny<string>(), It.IsAny<string>()))
            .Returns(BraintreeWebhookVerificationResult.Success(notification));
        return verification.Object;
    }

    private static BraintreeBillingWebhookService CreateService(
        Mock<IBillingWebhookRepository> repository,
        IBraintreeWebhookVerificationService verification)
    {
        return new BraintreeBillingWebhookService(
            repository.Object,
            verification,
            NullLogger<BraintreeBillingWebhookService>.Instance,
            Mock.Of<ISubscriptionLifecycleService>(),
            Mock.Of<ISubscriptionQueryService>(),
            Mock.Of<ISubscriptionBillingService>(),
            Mock.Of<ISubscriptionExternalIdService>());
    }
}
