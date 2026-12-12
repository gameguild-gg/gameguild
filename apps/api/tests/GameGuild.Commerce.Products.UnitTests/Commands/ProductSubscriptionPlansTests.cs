using FluentAssertions;
using GameGuild.Commerce.Subscriptions;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;
using Xunit;

namespace GameGuild.Commerce.Products.UnitTests.Commands;

public sealed class ProductSubscriptionPlansTests
{
    private readonly Mock<IProductRepository> _productRepository = new();
    private readonly Mock<IProductSubscriptionPlanRepository> _tierRepository = new();
    private readonly Mock<ISubscriptionPlanRepository> _subscriptionPlanRepository = new();
    private readonly Mock<ISubscriptionPlanListCache> _planListCache = new();
    private readonly List<ProductSubscriptionPlan> _storedTiers = [];
    private readonly List<SubscriptionPlan> _storedPlans = [];
    private readonly List<SubscriptionPlanIntervalPrice> _storedIntervals = [];

    private UpsertProductSubscriptionPlanCommandHandler CreateUpsertHandler()
    {
        _tierRepository
            .Setup(r => r.GetByProductIdAsync(It.IsAny<Guid>(), It.IsAny<bool>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((Guid productId, bool includeInactive, CancellationToken _) =>
                _storedTiers.Where(t => t.ProductId == productId && (includeInactive || t.IsActive)).ToList());
        _tierRepository
            .Setup(r => r.GetByIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((Guid id, CancellationToken _) => _storedTiers.FirstOrDefault(t => t.Id == id));
        _tierRepository
            .Setup(r => r.AddAsync(It.IsAny<ProductSubscriptionPlan>(), It.IsAny<CancellationToken>()))
            .Callback((ProductSubscriptionPlan tier, CancellationToken _) => _storedTiers.Add(tier))
            .Returns(Task.CompletedTask);
        _tierRepository
            .Setup(r => r.UpdateAsync(It.IsAny<ProductSubscriptionPlan>(), It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask);
        _tierRepository
            .Setup(r => r.SaveChangesAsync(It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask);

        _subscriptionPlanRepository
            .Setup(r => r.GetByIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((Guid id, CancellationToken _) => _storedPlans.FirstOrDefault(p => p.Id == id));
        _subscriptionPlanRepository
            .Setup(r => r.AddAsync(It.IsAny<SubscriptionPlan>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((SubscriptionPlan plan, CancellationToken _) =>
            {
                _storedPlans.Add(plan);
                return plan;
            });
        _subscriptionPlanRepository
            .Setup(r => r.UpdateAsync(It.IsAny<SubscriptionPlan>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((SubscriptionPlan plan, CancellationToken _) => plan);
        _subscriptionPlanRepository
            .Setup(r => r.UpsertIntervalPriceAsync(It.IsAny<SubscriptionPlanIntervalPrice>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((SubscriptionPlanIntervalPrice ip, CancellationToken _) =>
            {
                _storedIntervals.Add(ip);
                return ip;
            });

        return new UpsertProductSubscriptionPlanCommandHandler(
            _productRepository.Object,
            _tierRepository.Object,
            _subscriptionPlanRepository.Object,
            NullLogger<UpsertProductSubscriptionPlanCommandHandler>.Instance,
            _planListCache.Object);
    }

    [Fact]
    public async Task Upsert_CreatesBackingSubscriptionPlanWithProductFamilyAndIntervalPrice()
    {
        var product = new Product { Name = "Guild Coaching", Type = ProductType.Subscription, TenantId = Guid.NewGuid() };
        _productRepository
            .Setup(r => r.GetByIdAsync(product.Id, It.IsAny<CancellationToken>(), false, false, null))
            .ReturnsAsync(product);

        var handler = CreateUpsertHandler();
        var dto = await handler.Handle(
            new UpsertProductSubscriptionPlanCommand(
                product.Id,
                "Monthly VIP",
                19.99m,
                "usd",
                BillingCycle.Monthly,
                TrialPeriodDays: 7,
                IsDefault: true,
                ActorId: Guid.NewGuid()),
            CancellationToken.None);

        dto.ProductId.Should().Be(product.Id);
        dto.SubscriptionPlanId.Should().NotBeNull();
        dto.PlanFamily.Should().Be($"product:{product.Id:N}");
        dto.Currency.Should().Be("USD");
        dto.Price.Should().Be(19.99m);
        dto.TrialPeriodDays.Should().Be(7);
        dto.IsDefault.Should().BeTrue();

        _storedPlans.Should().ContainSingle(p =>
            p.Id == dto.SubscriptionPlanId
            && p.ProductId == product.Id
            && p.PlanFamily == $"product:{product.Id:N}"
            && p.MonthlyPriceInCents == 1999
            && p.TrialPeriodDays == 7);
        _storedIntervals.Should().ContainSingle(i =>
            i.PlanId == dto.SubscriptionPlanId
            && i.Interval == BillingCycle.Monthly
            && i.PriceInCents == 1999);
        _planListCache.Verify(c => c.Invalidate(), Times.Once);
    }

    [Fact]
    public async Task Upsert_RejectsNonSubscriptionProduct()
    {
        var product = new Product { Name = "Asset Pack", Type = ProductType.ResourcePack };
        _productRepository
            .Setup(r => r.GetByIdAsync(product.Id, It.IsAny<CancellationToken>(), false, false, null))
            .ReturnsAsync(product);

        var handler = CreateUpsertHandler();
        await FluentActions.Invoking(() => handler.Handle(
                new UpsertProductSubscriptionPlanCommand(product.Id, "Pro", 10m, "USD", BillingCycle.Monthly),
                CancellationToken.None))
            .Should().ThrowAsync<ProductSubscriptionPlanException>()
            .WithMessage("*ProductType.Subscription*");

        _storedPlans.Should().BeEmpty();
        _storedTiers.Should().BeEmpty();
    }

    [Fact]
    public async Task Upsert_UpdatingDefaultClearsSiblingDefaultAndDeactivateDisablesBackingPlan()
    {
        var product = new Product { Name = "Raid Tools", Type = ProductType.Subscription, TenantId = Guid.NewGuid() };
        _productRepository
            .Setup(r => r.GetByIdAsync(product.Id, It.IsAny<CancellationToken>(), false, false, null))
            .ReturnsAsync(product);

        var upsert = CreateUpsertHandler();
        var first = await upsert.Handle(
            new UpsertProductSubscriptionPlanCommand(product.Id, "Monthly", 10m, "USD", BillingCycle.Monthly, IsDefault: true),
            CancellationToken.None);
        var second = await upsert.Handle(
            new UpsertProductSubscriptionPlanCommand(product.Id, "Annual", 99m, "USD", BillingCycle.Annually, IsDefault: true),
            CancellationToken.None);

        _storedTiers.Single(t => t.Id == first.Id).IsDefault.Should().BeFalse();
        _storedTiers.Single(t => t.Id == second.Id).IsDefault.Should().BeTrue();
        _storedPlans.Single(p => p.Id == second.SubscriptionPlanId).AnnualPriceInCents.Should().Be(9900);

        var deactivate = new DeactivateProductSubscriptionPlanCommandHandler(
            _tierRepository.Object,
            _subscriptionPlanRepository.Object,
            NullLogger<DeactivateProductSubscriptionPlanCommandHandler>.Instance,
            _planListCache.Object);
        var deactivated = await deactivate.Handle(
            new DeactivateProductSubscriptionPlanCommand(product.Id, second.Id),
            CancellationToken.None);

        deactivated.IsActive.Should().BeFalse();
        _storedPlans.Single(p => p.Id == second.SubscriptionPlanId).IsActive.Should().BeFalse();
    }

    [Fact]
    public async Task EntitlementSyncHandler_GrantsTrialActiveSuspendsAndRevokesProductEntitlement()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var product = new Product { Name = "VIP Club", Type = ProductType.Subscription, TenantId = tenantId };
        var plan = new SubscriptionPlan("VIP Club - Monthly [12345678]", "prod-vip-1", 1500, "USD")
        {
            ProductId = product.Id,
            PlanFamily = $"product:{product.Id:N}"
        };
        var subscription = new Subscription(tenantId, plan.Id, userId, BillingCycle.Monthly, new Money(15m, "USD"), SystemClock.UtcNow);
        subscription.Plan = plan;

        var userProducts = new List<UserProduct>();
        var userProductRepo = new Mock<IUserProductRepository>();
        userProductRepo
            .Setup(r => r.GetBySubscriptionIdAsync(subscription.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(() => userProducts.FirstOrDefault(up => up.SubscriptionId == subscription.Id));
        userProductRepo
            .Setup(r => r.GetByUserAndProductAsync(userId, product.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(() => userProducts.FirstOrDefault(up => up.UserId == userId && up.ProductId == product.Id));
        userProductRepo
            .Setup(r => r.AddAsync(It.IsAny<UserProduct>(), It.IsAny<CancellationToken>()))
            .Callback((UserProduct up, CancellationToken _) => userProducts.Add(up))
            .Returns(Task.CompletedTask);
        userProductRepo
            .Setup(r => r.UpdateAsync(It.IsAny<UserProduct>(), It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask);
        userProductRepo
            .Setup(r => r.SaveChangesAsync(It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask);

        var productRepo = new Mock<IProductRepository>();
        productRepo
            .Setup(r => r.GetByIdAsync(product.Id, It.IsAny<CancellationToken>(), false, false, null))
            .ReturnsAsync(product);

        var subRepo = new Mock<ISubscriptionRepository>();
        subRepo
            .Setup(r => r.GetByIdAsync(subscription.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(subscription);

        var planRepo = new Mock<ISubscriptionPlanRepository>();
        var entitlementService = new EntitlementService(
            userProductRepo.Object,
            productRepo.Object,
            NullLogger<EntitlementService>.Instance);

        var handler = new ProductSubscriptionEntitlementSyncHandler(
            subRepo.Object,
            planRepo.Object,
            entitlementService,
            NullLogger<ProductSubscriptionEntitlementSyncHandler>.Instance);

        var trialEnd = SystemClock.UtcNow.AddDays(14);
        await handler.Handle(new TrialStartedEvent(subscription.Id, tenantId, trialEnd), CancellationToken.None);
        userProducts.Should().ContainSingle(up =>
            up.SubscriptionId == subscription.Id
            && up.AccessStatus == ProductAccessStatus.Active
            && up.SubscriptionStatus == EntitlementSubscriptionStatus.Trial
            && up.AccessEndDate == trialEnd);

        await handler.Handle(new SubscriptionActivatedEvent(subscription.Id, tenantId), CancellationToken.None);
        userProducts.Single().SubscriptionStatus.Should().Be(EntitlementSubscriptionStatus.Active);
        userProducts.Single().AccessStatus.Should().Be(ProductAccessStatus.Active);

        await handler.Handle(new SubscriptionSuspendedEvent(subscription.Id, tenantId, "RefundIssued"), CancellationToken.None);
        userProducts.Single().AccessStatus.Should().Be(ProductAccessStatus.Suspended);
        userProducts.Single().SubscriptionStatus.Should().Be(EntitlementSubscriptionStatus.Suspended);

        await handler.Handle(new SubscriptionCancelledEvent(subscription.Id, tenantId, CancellationReason.UserRequested, SubscriptionStatus.Suspended), CancellationToken.None);
        userProducts.Single().AccessStatus.Should().Be(ProductAccessStatus.Revoked);
        userProducts.Single().SubscriptionStatus.Should().Be(EntitlementSubscriptionStatus.Cancelled);
    }

    [Fact]
    public async Task EntitlementSyncHandler_IgnoresPlatformPlansWithoutProductId()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var plan = new SubscriptionPlan("Platform Pro", "platform-pro", 2900, "USD");
        var subscription = new Subscription(tenantId, plan.Id, userId, BillingCycle.Monthly, new Money(29m, "USD"), SystemClock.UtcNow);
        subscription.Plan = plan;

        var subRepo = new Mock<ISubscriptionRepository>();
        subRepo.Setup(r => r.GetByIdAsync(subscription.Id, It.IsAny<CancellationToken>())).ReturnsAsync(subscription);
        var planRepo = new Mock<ISubscriptionPlanRepository>();
        var entitlementService = new Mock<IEntitlementService>();

        var handler = new ProductSubscriptionEntitlementSyncHandler(
            subRepo.Object,
            planRepo.Object,
            entitlementService.Object,
            NullLogger<ProductSubscriptionEntitlementSyncHandler>.Instance);

        await handler.Handle(new SubscriptionActivatedEvent(subscription.Id, tenantId), CancellationToken.None);

        entitlementService.Verify(
            e => e.SyncSubscriptionEntitlementAsync(
                It.IsAny<Guid>(), It.IsAny<Guid>(), It.IsAny<Guid>(),
                It.IsAny<EntitlementSubscriptionStatus>(), It.IsAny<DateTime?>(), It.IsAny<DateTime?>(),
                It.IsAny<decimal>(), It.IsAny<string>(), It.IsAny<string?>(), It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task Upsert_RejectsUnsupportedIntervalCountAndCadenceAndKeepsUnpublishedBackingPlanInactive()
    {
        var draftProduct = new Product
        {
            Name = "Draft Sub",
            Type = ProductType.Subscription,
            IsPublished = false,
            TenantId = Guid.NewGuid()
        };
        _productRepository
            .Setup(r => r.GetByIdAsync(draftProduct.Id, It.IsAny<CancellationToken>(), false, false, null))
            .ReturnsAsync(draftProduct);

        var handler = CreateUpsertHandler();

        await FluentActions.Invoking(() => handler.Handle(
                new UpsertProductSubscriptionPlanCommand(draftProduct.Id, "BiMonthly", 20m, "USD", BillingCycle.Monthly, IntervalCount: 2),
                CancellationToken.None))
            .Should().ThrowAsync<ProductSubscriptionPlanException>()
            .WithMessage("*IntervalCount*");

        await FluentActions.Invoking(() => handler.Handle(
                new UpsertProductSubscriptionPlanCommand(draftProduct.Id, "Weekly", 5m, "USD", BillingCycle.Weekly),
                CancellationToken.None))
            .Should().ThrowAsync<ProductSubscriptionPlanException>()
            .WithMessage("*BillingInterval*");

        var dto = await handler.Handle(
            new UpsertProductSubscriptionPlanCommand(draftProduct.Id, "Monthly", 15m, "USD", BillingCycle.Monthly, IsActive: true),
            CancellationToken.None);
        _storedPlans.Single(p => p.Id == dto.SubscriptionPlanId).IsActive.Should().BeFalse();
    }

    [Fact]
    public async Task EntitlementSync_PreservesPermanentPurchaseAndRefreshesOnRenewalAndReactivation()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var product = new Product { Name = "VIP Club", Type = ProductType.Subscription, TenantId = tenantId };
        var plan = new SubscriptionPlan("VIP - Monthly [12345678]", "prod-vip-2", 1500, "USD")
        {
            ProductId = product.Id,
            PlanFamily = $"product:{product.Id:N}"
        };
        var subscription = new Subscription(tenantId, plan.Id, userId, BillingCycle.Monthly, new Money(15m, "USD"), SystemClock.UtcNow);
        subscription.Plan = plan;

        var permanent = UserProduct.Create(userId, product.Id, ProductAcquisitionType.Purchase, 99m, "USD", null, tenantId);
        var userProductRepo = new Mock<IUserProductRepository>();
        userProductRepo.Setup(r => r.GetBySubscriptionIdAsync(subscription.Id, It.IsAny<CancellationToken>())).ReturnsAsync((UserProduct?)null);
        userProductRepo.Setup(r => r.GetByUserAndProductAsync(userId, product.Id, It.IsAny<CancellationToken>())).ReturnsAsync(permanent);

        var entitlementService = new EntitlementService(
            userProductRepo.Object,
            Mock.Of<IProductRepository>(),
            NullLogger<EntitlementService>.Instance);

        var subRepo = new Mock<ISubscriptionRepository>();
        subRepo.Setup(r => r.GetByIdAsync(subscription.Id, It.IsAny<CancellationToken>())).ReturnsAsync(subscription);

        var handler = new ProductSubscriptionEntitlementSyncHandler(
            subRepo.Object,
            Mock.Of<ISubscriptionPlanRepository>(),
            entitlementService,
            NullLogger<ProductSubscriptionEntitlementSyncHandler>.Instance);

        await handler.Handle(new SubscriptionCancelledEvent(subscription.Id, tenantId, CancellationReason.UserRequested, SubscriptionStatus.Active), CancellationToken.None);
        permanent.AccessStatus.Should().Be(ProductAccessStatus.Active);
        permanent.AcquisitionType.Should().Be(ProductAcquisitionType.Purchase);

        await handler.Handle(new SubscriptionRenewedEvent(subscription.Id, tenantId, 2, new Money(15m, "USD")), CancellationToken.None);
        await handler.Handle(new SubscriptionReactivatedEvent(subscription.Id, tenantId), CancellationToken.None);
        permanent.AccessStatus.Should().Be(ProductAccessStatus.Active);
    }
}
