using FluentAssertions;
using GameGuild.Commerce;
using GameGuild.Commerce.Payments;
using GameGuild.Commerce.Subscriptions;
using GameGuild.CQRS;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;
using Xunit;

namespace GameGuild.Commerce.Subscriptions.UnitTests.Commands;

public sealed class StartSubscriptionCheckoutCommandHandlerTests
{
    private readonly Mock<ISubscriptionRepository> _subscriptionRepository = new();
    private readonly Mock<ISubscriptionPlanRepository> _planRepository = new();
    private readonly Mock<ISender> _sender = new();
    private readonly Mock<ISubscriptionPromoCoordinator> _promoCoordinator = new();
    private readonly List<Subscription> _storedSubscriptions = [];

    private StartSubscriptionCheckoutCommandHandler CreateHandler(bool includePromoCoordinator = true)
    {
        _subscriptionRepository
            .Setup(r => r.GetByTenantIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(() => _storedSubscriptions.ToList());
        _subscriptionRepository
            .Setup(r => r.AddAsync(It.IsAny<Subscription>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((Subscription s, CancellationToken _) =>
            {
                _storedSubscriptions.Add(s);
                return s;
            });
        _subscriptionRepository
            .Setup(r => r.UpdateAsync(It.IsAny<Subscription>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((Subscription s, CancellationToken _) => s);

        var guard = new SubscriptionPlanFamilyGuard(_subscriptionRepository.Object, _planRepository.Object);

        return new StartSubscriptionCheckoutCommandHandler(
            _subscriptionRepository.Object,
            _planRepository.Object,
            guard,
            _sender.Object,
            NullLogger<StartSubscriptionCheckoutCommandHandler>.Instance,
            promoCoordinator: includePromoCoordinator ? _promoCoordinator.Object : null);
    }

    [Fact]
    public async Task FreePlanWithoutTrial_ActivatesImmediatelyWithoutCard()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var plan = new SubscriptionPlan("Starter Free", "starter-free", 0, "USD")
        {
            Type = SubscriptionPlanType.Free,
            PlanFamily = "core"
        };
        _planRepository.Setup(r => r.GetByIdAsync(plan.Id, It.IsAny<CancellationToken>())).ReturnsAsync(plan);

        var handler = CreateHandler();
        var result = await handler.Handle(
            new StartSubscriptionCheckoutCommand(tenantId, userId, plan.Id, BillingCycle.Monthly),
            CancellationToken.None);

        result.RequiresPaymentMethod.Should().BeFalse();
        result.IsTrial.Should().BeFalse();
        result.Status.Should().Be(SubscriptionStatus.Active.ToString());
        result.Amount.Should().Be(0m);
        result.SetupIntentId.Should().BeNull();
        result.ClientSecret.Should().BeNull();
        _storedSubscriptions.Should().ContainSingle(s => s.Status == SubscriptionStatus.Active && s.PlanId == plan.Id);
        _sender.Verify(s => s.Send(It.IsAny<CreateSetupIntentCommand>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task PaidPlan_CreatesPendingSubscriptionAndStripeSetupIntent()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var plan = new SubscriptionPlan("Pro", "pro", 2900, "USD") { PlanFamily = "core" };
        _planRepository.Setup(r => r.GetByIdAsync(plan.Id, It.IsAny<CancellationToken>())).ReturnsAsync(plan);
        _sender
            .Setup(s => s.Send(It.IsAny<CreateSetupIntentCommand>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((CreateSetupIntentCommand cmd, CancellationToken _) =>
                new CreateSetupIntentCommandResult(cmd.SubscriptionId, "cus_123", "seti_123", "seti_123_secret_abc"));

        var handler = CreateHandler();
        var result = await handler.Handle(
            new StartSubscriptionCheckoutCommand(tenantId, userId, plan.Id, BillingCycle.Monthly, CustomerEmail: "buyer@example.test"),
            CancellationToken.None);

        result.RequiresPaymentMethod.Should().BeTrue();
        result.IsTrial.Should().BeFalse();
        result.TrialDays.Should().Be(0);
        result.Status.Should().Be(SubscriptionStatus.PendingActivation.ToString());
        result.Amount.Should().Be(29m);
        result.OriginalAmount.Should().Be(29m);
        result.DiscountAmount.Should().Be(0m);
        result.StripeCustomerId.Should().Be("cus_123");
        result.SetupIntentId.Should().Be("seti_123");
        result.ClientSecret.Should().Be("seti_123_secret_abc");
        _storedSubscriptions.Should().ContainSingle(s => s.Status == SubscriptionStatus.PendingActivation && s.PendingTrialDays == 0);
    }

    [Fact]
    public async Task TrialPlan_StaysPendingActivationUntilCardIsConfirmed()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var plan = new SubscriptionPlan("Pro Trial", "pro-trial", 2900, "USD")
        {
            TrialPeriodDays = 14,
            PlanFamily = "core"
        };
        _planRepository.Setup(r => r.GetByIdAsync(plan.Id, It.IsAny<CancellationToken>())).ReturnsAsync(plan);
        _sender
            .Setup(s => s.Send(It.IsAny<CreateSetupIntentCommand>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((CreateSetupIntentCommand cmd, CancellationToken _) =>
                new CreateSetupIntentCommandResult(cmd.SubscriptionId, "cus_trial", "seti_trial", "seti_trial_secret"));

        var handler = CreateHandler();
        var result = await handler.Handle(
            new StartSubscriptionCheckoutCommand(tenantId, userId, plan.Id, BillingCycle.Monthly, CustomerEmail: "trial@example.test"),
            CancellationToken.None);

        result.RequiresPaymentMethod.Should().BeTrue();
        result.IsTrial.Should().BeTrue();
        result.TrialDays.Should().Be(14);
        result.Status.Should().Be(SubscriptionStatus.PendingActivation.ToString());
        _storedSubscriptions.Should().ContainSingle(s =>
            s.Status == SubscriptionStatus.PendingActivation
            && s.TrialEndDate == null
            && s.PendingTrialDays == 14);
    }

    [Fact]
    public async Task PromoCode_AppliedServerSideReducesAmountExtendsPendingTrialAndRecordsUsage()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var plan = new SubscriptionPlan("Pro", "pro", 5000, "USD") { TrialPeriodDays = 7 };
        _planRepository.Setup(r => r.GetByIdAsync(plan.Id, It.IsAny<CancellationToken>())).ReturnsAsync(plan);

        var applied = new SubscriptionPromoCodeApplication(
            Guid.NewGuid(),
            "LAUNCH20",
            DiscountAmount: 10m,
            TrialExtensionDays: 7,
            FreeMonthsGranted: 0);
        _promoCoordinator
            .Setup(p => p.QuoteForSubscriptionCreationAsync(It.IsAny<SubscriptionPromoQuoteRequest>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(new SubscriptionPromoQuoteResult(50m, 40m, 10m, [applied], [], "USD"));
        _promoCoordinator
            .Setup(p => p.RecordSubscriptionUsageAsync(It.IsAny<SubscriptionPromoUsageRecordRequest>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync([Guid.NewGuid()]);
        _sender
            .Setup(s => s.Send(It.IsAny<CreateSetupIntentCommand>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((CreateSetupIntentCommand cmd, CancellationToken _) =>
                new CreateSetupIntentCommandResult(cmd.SubscriptionId, "cus_promo", "seti_promo", "seti_promo_secret"));

        var handler = CreateHandler();
        var result = await handler.Handle(
            new StartSubscriptionCheckoutCommand(
                tenantId,
                userId,
                plan.Id,
                BillingCycle.Monthly,
                PromoCode: " LAUNCH20 ",
                CustomerEmail: "promo@example.test"),
            CancellationToken.None);

        result.OriginalAmount.Should().Be(50m);
        result.Amount.Should().Be(40m);
        result.DiscountAmount.Should().Be(10m);
        result.AppliedPromoCode.Should().Be("LAUNCH20");
        result.IsTrial.Should().BeTrue();
        result.TrialDays.Should().Be(14);
        _promoCoordinator.Verify(
            p => p.RecordSubscriptionUsageAsync(
                It.Is<SubscriptionPromoUsageRecordRequest>(r => r.SubscriptionId == result.SubscriptionId && r.AppliedCodes.Count == 1),
                It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Fact]
    public async Task InvalidPromoCode_FailsClosedBeforeCreatingSubscription()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var plan = new SubscriptionPlan("Pro", "pro", 5000, "USD");
        _planRepository.Setup(r => r.GetByIdAsync(plan.Id, It.IsAny<CancellationToken>())).ReturnsAsync(plan);
        _promoCoordinator
            .Setup(p => p.QuoteForSubscriptionCreationAsync(It.IsAny<SubscriptionPromoQuoteRequest>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(new SubscriptionPromoQuoteResult(
                50m,
                50m,
                0m,
                [],
                [new SubscriptionPromoRejectedCode("EXPIRED", "Expired")],
                "USD"));

        var handler = CreateHandler();
        await FluentActions.Invoking(() => handler.Handle(
                new StartSubscriptionCheckoutCommand(tenantId, userId, plan.Id, BillingCycle.Monthly, PromoCode: "EXPIRED", CustomerEmail: "a@b.test"),
                CancellationToken.None))
            .Should().ThrowAsync<SubscriptionPromoCodesRejectedException>();

        _storedSubscriptions.Should().BeEmpty();
    }

    [Fact]
    public async Task SamePlanFamilyConflict_RefusesSecondActiveSubscriptionForTenant()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var basic = new SubscriptionPlan("Basic", "basic", 1000, "USD") { PlanFamily = "workspace" };
        var pro = new SubscriptionPlan("Pro", "pro", 3000, "USD") { PlanFamily = "WORKSPACE" };
        _planRepository.Setup(r => r.GetByIdAsync(basic.Id, It.IsAny<CancellationToken>())).ReturnsAsync(basic);
        _planRepository.Setup(r => r.GetByIdAsync(pro.Id, It.IsAny<CancellationToken>())).ReturnsAsync(pro);

        var existing = new Subscription(tenantId, basic.Id, userId, BillingCycle.Monthly, new Money(10m, "USD"), SystemClock.UtcNow);
        existing.Activate();
        _storedSubscriptions.Add(existing);

        var handler = CreateHandler();
        await FluentActions.Invoking(() => handler.Handle(
                new StartSubscriptionCheckoutCommand(tenantId, userId, pro.Id, BillingCycle.Monthly, CustomerEmail: "a@b.test"),
                CancellationToken.None))
            .Should().ThrowAsync<SubscriptionPlanFamilyConflictException>()
            .Where(ex => ex.PlanFamilyKey == "workspace" && ex.ConflictingSubscriptionId == existing.Id);
    }

    [Fact]
    public async Task DifferentPlanFamily_IsAllowedAlongsideExistingActiveSubscription()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var core = new SubscriptionPlan("Core", "core", 1000, "USD") { PlanFamily = "workspace" };
        var addon = new SubscriptionPlan("AI Addon", "ai-addon", 1500, "USD") { PlanFamily = "ai-addon" };
        _planRepository.Setup(r => r.GetByIdAsync(core.Id, It.IsAny<CancellationToken>())).ReturnsAsync(core);
        _planRepository.Setup(r => r.GetByIdAsync(addon.Id, It.IsAny<CancellationToken>())).ReturnsAsync(addon);
        _sender
            .Setup(s => s.Send(It.IsAny<CreateSetupIntentCommand>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((CreateSetupIntentCommand cmd, CancellationToken _) =>
                new CreateSetupIntentCommandResult(cmd.SubscriptionId, "cus_addon", "seti_addon", "seti_addon_secret"));

        var existing = new Subscription(tenantId, core.Id, userId, BillingCycle.Monthly, new Money(10m, "USD"), SystemClock.UtcNow);
        existing.Activate();
        _storedSubscriptions.Add(existing);

        var handler = CreateHandler();
        var result = await handler.Handle(
            new StartSubscriptionCheckoutCommand(tenantId, userId, addon.Id, BillingCycle.Monthly, CustomerEmail: "a@b.test"),
            CancellationToken.None);

        result.RequiresPaymentMethod.Should().BeTrue();
        result.PlanFamily.Should().Be("ai-addon");
    }

    [Fact]
    public async Task SetupIntentFailure_CancelsPendingSubscriptionWithoutBurningPromoCode()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var plan = new SubscriptionPlan("Pro", "pro", 2900, "USD");
        _planRepository.Setup(r => r.GetByIdAsync(plan.Id, It.IsAny<CancellationToken>())).ReturnsAsync(plan);
        var applied = new SubscriptionPromoCodeApplication(Guid.NewGuid(), "ONCEONLY", 5m, null, null);
        _promoCoordinator
            .Setup(p => p.QuoteForSubscriptionCreationAsync(It.IsAny<SubscriptionPromoQuoteRequest>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(new SubscriptionPromoQuoteResult(29m, 24m, 5m, [applied], [], "USD"));
        _sender
            .Setup(s => s.Send(It.IsAny<CreateSetupIntentCommand>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((CreateSetupIntentCommand cmd, CancellationToken _) =>
                new CreateSetupIntentCommandResult(cmd.SubscriptionId, null, null, null, Error: "Stripe unavailable"));

        var handler = CreateHandler();
        await FluentActions.Invoking(() => handler.Handle(
                new StartSubscriptionCheckoutCommand(tenantId, userId, plan.Id, BillingCycle.Monthly, PromoCode: "ONCEONLY", CustomerEmail: "a@b.test"),
                CancellationToken.None))
            .Should().ThrowAsync<GameGuild.DomainException>()
            .WithMessage("*Stripe unavailable*");

        _storedSubscriptions.Should().ContainSingle(s => s.Status == SubscriptionStatus.Cancelled);
        _promoCoordinator.Verify(
            p => p.RecordSubscriptionUsageAsync(It.IsAny<SubscriptionPromoUsageRecordRequest>(), It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task PromoQuotaExhaustedAtRecordTime_CancelsPendingSubscriptionAndFailsClosed()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var plan = new SubscriptionPlan("Pro", "pro", 2900, "USD");
        _planRepository.Setup(r => r.GetByIdAsync(plan.Id, It.IsAny<CancellationToken>())).ReturnsAsync(plan);
        var applied = new SubscriptionPromoCodeApplication(Guid.NewGuid(), "LASTONE", 5m, null, null);
        _promoCoordinator
            .Setup(p => p.QuoteForSubscriptionCreationAsync(It.IsAny<SubscriptionPromoQuoteRequest>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(new SubscriptionPromoQuoteResult(29m, 24m, 5m, [applied], [], "USD"));
        _promoCoordinator
            .Setup(p => p.RecordSubscriptionUsageAsync(It.IsAny<SubscriptionPromoUsageRecordRequest>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(Array.Empty<Guid>());
        _sender
            .Setup(s => s.Send(It.IsAny<CreateSetupIntentCommand>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((CreateSetupIntentCommand cmd, CancellationToken _) =>
                new CreateSetupIntentCommandResult(cmd.SubscriptionId, "cus_1", "seti_1", "seti_secret"));

        var handler = CreateHandler();
        await FluentActions.Invoking(() => handler.Handle(
                new StartSubscriptionCheckoutCommand(tenantId, userId, plan.Id, BillingCycle.Monthly, PromoCode: "LASTONE", CustomerEmail: "a@b.test"),
                CancellationToken.None))
            .Should().ThrowAsync<SubscriptionCheckoutException>()
            .WithMessage("*redemption limit*");

        _storedSubscriptions.Should().ContainSingle(s => s.Status == SubscriptionStatus.Cancelled);
    }

    [Fact]
    public async Task ProductBoundPlan_ForwardsProductIdToPromoQuoteAndResult()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var productId = Guid.NewGuid();
        var plan = new SubscriptionPlan("Coaching Pro", "coaching-pro", 4000, "USD")
        {
            PlanFamily = $"product:{productId:N}",
            ProductId = productId
        };
        _planRepository.Setup(r => r.GetByIdAsync(plan.Id, It.IsAny<CancellationToken>())).ReturnsAsync(plan);

        var applied = new SubscriptionPromoCodeApplication(Guid.NewGuid(), "PROD10", 4m, null, null);
        _promoCoordinator
            .Setup(p => p.QuoteForSubscriptionCreationAsync(
                It.Is<SubscriptionPromoQuoteRequest>(r => r.ProductId == productId && r.PlanId == plan.Id),
                It.IsAny<CancellationToken>()))
            .ReturnsAsync(new SubscriptionPromoQuoteResult(40m, 36m, 4m, [applied], [], "USD"));
        _promoCoordinator
            .Setup(p => p.RecordSubscriptionUsageAsync(It.IsAny<SubscriptionPromoUsageRecordRequest>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync([Guid.NewGuid()]);
        _sender
            .Setup(s => s.Send(It.IsAny<CreateSetupIntentCommand>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((CreateSetupIntentCommand cmd, CancellationToken _) =>
                new CreateSetupIntentCommandResult(cmd.SubscriptionId, "cus_prod", "seti_prod", "seti_prod_secret"));

        var handler = CreateHandler();
        var result = await handler.Handle(
            new StartSubscriptionCheckoutCommand(
                tenantId,
                userId,
                plan.Id,
                BillingCycle.Monthly,
                PromoCode: "PROD10",
                CustomerEmail: "buyer@example.test",
                ProductId: productId),
            CancellationToken.None);

        result.ProductId.Should().Be(productId);
        result.Amount.Should().Be(36m);
        result.AppliedPromoCode.Should().Be("PROD10");
    }

    [Fact]
    public async Task MismatchedProductId_RefusesCheckoutBeforeCreatingSubscription()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var plan = new SubscriptionPlan("Platform Pro", "platform-pro", 2900, "USD");
        _planRepository.Setup(r => r.GetByIdAsync(plan.Id, It.IsAny<CancellationToken>())).ReturnsAsync(plan);

        var handler = CreateHandler();
        await FluentActions.Invoking(() => handler.Handle(
                new StartSubscriptionCheckoutCommand(
                    tenantId,
                    userId,
                    plan.Id,
                    BillingCycle.Monthly,
                    CustomerEmail: "buyer@example.test",
                    ProductId: Guid.NewGuid()),
                CancellationToken.None))
            .Should().ThrowAsync<SubscriptionCheckoutException>()
            .WithMessage("*not linked to marketplace product*");

        _storedSubscriptions.Should().BeEmpty();
    }
}
