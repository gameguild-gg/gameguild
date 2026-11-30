using FluentAssertions;
using GameGuild.Commerce.Products;
using Moq;
using Xunit;

namespace GameGuild.Commerce.Orders.UnitTests;

/// <summary>
///     Orders' side of a payment the provider confirmed (issue #1426): the order is marked paid
///     against that payment and fulfilled under the guard every completion goes through, and an
///     order that cannot be, or need not be, fulfilled is left exactly as it was.
/// </summary>
public class ProviderSettledOrderHandlerTests
{
    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task SettleAsync_UnpaidOrder_IsMarkedPaidAgainstThePaymentAndFulfilled(bool processing)
    {
        // The provider confirmed the intent while the buyer was away (a redirect for authentication).
        var order = OrderTestFactory.CreatePendingOrder();
        OrderTestFactory.AddLineItem(order, Guid.NewGuid(), "Starter course", 40m);
        if (processing)
        {
            order.StartPaymentProcessing();
        }

        var paymentId = Guid.NewGuid();
        var fixture = CreateHarness(order, isSettled: true);

        var outcome = await fixture.Handler.SettleAsync(SettledPayment(order, paymentId), CancellationToken.None);

        outcome.Should().Be(ProviderSettledOrderOutcome.Fulfilled);
        order.Status.Should().Be(OrderStatus.Fulfilled);
        order.PaymentId.Should().Be(paymentId);
        order.ExternalPaymentId.Should().Be("pi_confirmed");
        fixture.Entitlements.Verify(service => service.GrantEntitlementAsync(
            order.UserId,
            It.IsAny<Guid>(),
            ProductAcquisitionType.Purchase,
            40m,
            order.Currency,
            null,
            order.Id,
            It.IsAny<CancellationToken>()), Times.Once);
        fixture.Transaction.CommitCalled.Should().BeTrue();
    }

    [Fact]
    public async Task SettleAsync_OrderLeftPaidWithoutFulfilment_IsFulfilled()
    {
        // The browser that captured it never asked for the completion.
        var order = OrderTestFactory.CreatePendingOrder();
        OrderTestFactory.AddLineItem(order, Guid.NewGuid(), "Starter course", 40m);
        var paymentId = Guid.NewGuid();
        order.MarkAsPaidPendingFulfillment(paymentId, "pi_confirmed");
        var fixture = CreateHarness(order, isSettled: true);

        var outcome = await fixture.Handler.SettleAsync(SettledPayment(order, paymentId), CancellationToken.None);

        outcome.Should().Be(ProviderSettledOrderOutcome.Fulfilled);
        order.Status.Should().Be(OrderStatus.Fulfilled);
    }

    [Fact]
    public async Task SettleAsync_OrderFulfilledWhileWaitingForTheLock_IsLeftToTheFirst()
    {
        // The buyer's completion and the provider's confirmation can arrive together (issue #1426).
        // The callback plays the reload: by the time the lock is ours, the row says fulfilled.
        var order = OrderTestFactory.CreatePendingOrder();
        OrderTestFactory.AddLineItem(order, Guid.NewGuid(), "Tracked print", 40m);
        var paymentId = Guid.NewGuid();
        order.MarkAsPaidPendingFulfillment(paymentId, "pi_confirmed");
        var harness = CreateHarness(order, isSettled: true);
        harness.DbContext
            .Setup(db => db.BeginTransactionAsync(It.IsAny<CancellationToken>()))
            .Callback(() => order.MarkAsFulfilled())
            .ReturnsAsync(harness.Transaction);
        var inventory = new Mock<IProductInventoryService>();
        inventory
            .Setup(service => service.TryCommitSaleAsync(It.IsAny<IReadOnlyCollection<(Guid ProductId, int Quantity)>>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(true);
        var handler = new ProviderSettledOrderHandler(
            harness.Repository.Object, harness.Entitlements.Object, harness.DbContext.Object, OrderTestFactory.CreatePaymentAuthority(), inventory.Object);

        var outcome = await handler.SettleAsync(SettledPayment(order, paymentId), CancellationToken.None);

        outcome.Should().Be(ProviderSettledOrderOutcome.AlreadyFulfilled);
        inventory.Verify(
            service => service.TryCommitSaleAsync(It.IsAny<IReadOnlyCollection<(Guid ProductId, int Quantity)>>(), It.IsAny<CancellationToken>()),
            Times.Never);
        harness.Entitlements.VerifyNoOtherCalls();
        harness.Transaction.CommitCalled.Should().BeFalse();
        harness.Transaction.RollbackCalled.Should().BeTrue();
    }

    [Theory]
    [InlineData(OrderStatus.Fulfilled)]
    [InlineData(OrderStatus.Completed)]
    public async Task SettleAsync_AlreadyFulfilledOrder_IsLeftAlone(OrderStatus status)
    {
        var order = OrderTestFactory.CreatePendingOrder();
        OrderTestFactory.AddLineItem(order, Guid.NewGuid(), "Starter course", 40m);
        var paymentId = Guid.NewGuid();
        order.MarkAsPaidPendingFulfillment(paymentId, "pi_confirmed");
        if (status == OrderStatus.Fulfilled)
        {
            order.MarkAsFulfilled();
        }
        else
        {
            // Completed is the legacy spelling of fulfilled, with no method of its own.
            typeof(Order).GetProperty(nameof(Order.Status))!.SetValue(order, status);
        }

        var fixture = CreateHarness(order, isSettled: true);

        var outcome = await fixture.Handler.SettleAsync(SettledPayment(order, paymentId), CancellationToken.None);

        outcome.Should().Be(ProviderSettledOrderOutcome.AlreadyFulfilled);
        order.Status.Should().Be(status);
        fixture.Entitlements.VerifyNoOtherCalls();
        fixture.Repository.Verify(repo => repo.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task SettleAsync_UnknownOrder_IsNotFound()
    {
        var fixture = CreateHarness(order: null, isSettled: true);

        var outcome = await fixture.Handler.SettleAsync(
            new ProviderSettledOrderPayment(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), "pi_confirmed"),
            CancellationToken.None);

        outcome.Should().Be(ProviderSettledOrderOutcome.OrderNotFound);
    }

    [Fact]
    public async Task SettleAsync_OrderOfAnotherTenant_IsNotTouched()
    {
        var order = OrderTestFactory.CreatePendingOrder();
        OrderTestFactory.AddLineItem(order, Guid.NewGuid(), "Starter course", 40m);
        var fixture = CreateHarness(order, isSettled: true);

        var outcome = await fixture.Handler.SettleAsync(
            new ProviderSettledOrderPayment(order.Id, Guid.NewGuid(), Guid.NewGuid(), "pi_confirmed"),
            CancellationToken.None);

        outcome.Should().Be(ProviderSettledOrderOutcome.TenantMismatch);
        order.Status.Should().Be(OrderStatus.Pending);
        fixture.Entitlements.VerifyNoOtherCalls();
    }

    [Fact]
    public async Task SettleAsync_OrderBoundToAnotherPayment_IsNotTouched()
    {
        var order = OrderTestFactory.CreatePendingOrder();
        OrderTestFactory.AddLineItem(order, Guid.NewGuid(), "Starter course", 40m);
        order.MarkAsPaidPendingFulfillment(Guid.NewGuid(), "pi_first");
        var firstPaymentId = order.PaymentId!.Value;
        var fixture = CreateHarness(order, isSettled: true);

        var outcome = await fixture.Handler.SettleAsync(
            new ProviderSettledOrderPayment(order.Id, order.TenantId!.Value, Guid.NewGuid(), "pi_second"),
            CancellationToken.None);

        outcome.Should().Be(ProviderSettledOrderOutcome.BoundToAnotherPayment);
        order.Status.Should().Be(OrderStatus.Paid);
        order.PaymentId.Should().Be(firstPaymentId);
        fixture.Entitlements.VerifyNoOtherCalls();
    }

    [Fact]
    public async Task SettleAsync_OrderWithoutPayableLines_IsNotEligible()
    {
        var order = OrderTestFactory.CreatePendingOrder();
        var fixture = CreateHarness(order, isSettled: true);

        var outcome = await fixture.Handler.SettleAsync(SettledPayment(order, Guid.NewGuid()), CancellationToken.None);

        outcome.Should().Be(ProviderSettledOrderOutcome.NotEligible);
        order.Status.Should().Be(OrderStatus.Pending);
        fixture.Repository.Verify(repo => repo.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task SettleAsync_OrderWithASubscriptionLine_IsNotMarkedPaid()
    {
        // A subscription needs its own authority to be fulfilled, so the order is left awaiting it.
        var order = OrderTestFactory.CreatePendingOrder();
        OrderTestFactory.AddLineItem(order, Guid.NewGuid(), "Studio monthly", 30m, isSubscription: true);
        var fixture = CreateHarness(order, isSettled: true);

        var outcome = await fixture.Handler.SettleAsync(SettledPayment(order, Guid.NewGuid()), CancellationToken.None);

        outcome.Should().Be(ProviderSettledOrderOutcome.NotEligible);
        order.Status.Should().Be(OrderStatus.Pending);
        order.PaymentId.Should().BeNull();
    }

    [Fact]
    public async Task SettleAsync_PaymentNotReportedSettled_LeavesTheOrderPaid()
    {
        var order = OrderTestFactory.CreatePendingOrder();
        OrderTestFactory.AddLineItem(order, Guid.NewGuid(), "Starter course", 40m);
        var paymentId = Guid.NewGuid();
        order.MarkAsPaidPendingFulfillment(paymentId, "pi_confirmed");
        var fixture = CreateHarness(order, isSettled: false);

        var outcome = await fixture.Handler.SettleAsync(SettledPayment(order, paymentId), CancellationToken.None);

        outcome.Should().Be(ProviderSettledOrderOutcome.PaymentNotSettled);
        order.Status.Should().Be(OrderStatus.Paid);
        fixture.DbContext.Verify(db => db.BeginTransactionAsync(It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task SettleAsync_RefusedEntitlement_LeavesTheOrderPaid()
    {
        var order = OrderTestFactory.CreatePendingOrder();
        OrderTestFactory.AddLineItem(order, Guid.NewGuid(), "Starter course", 40m);
        var paymentId = Guid.NewGuid();
        order.MarkAsPaidPendingFulfillment(paymentId, "pi_confirmed");
        var fixture = CreateHarness(order, isSettled: true, grantSucceeds: false);

        var outcome = await fixture.Handler.SettleAsync(SettledPayment(order, paymentId), CancellationToken.None);

        outcome.Should().Be(ProviderSettledOrderOutcome.FulfilmentRefused);
        order.Status.Should().Be(OrderStatus.Paid);
        fixture.Transaction.RollbackCalled.Should().BeTrue();
    }

    [Fact]
    public async Task SettleAsync_RefusedStock_LeavesTheOrderPaid()
    {
        var order = OrderTestFactory.CreatePendingOrder();
        OrderTestFactory.AddLineItem(order, Guid.NewGuid(), "Tracked print", 40m);
        var paymentId = Guid.NewGuid();
        order.MarkAsPaidPendingFulfillment(paymentId, "pi_confirmed");
        var fixture = CreateHarness(order, isSettled: true);
        var inventory = new Mock<IProductInventoryService>();
        inventory
            .Setup(service => service.TryCommitSaleAsync(It.IsAny<IReadOnlyCollection<(Guid ProductId, int Quantity)>>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(false);
        var handler = new ProviderSettledOrderHandler(
            fixture.Repository.Object, fixture.Entitlements.Object, fixture.DbContext.Object, OrderTestFactory.CreatePaymentAuthority(), inventory.Object);

        var outcome = await handler.SettleAsync(SettledPayment(order, paymentId), CancellationToken.None);

        outcome.Should().Be(ProviderSettledOrderOutcome.FulfilmentRefused);
        order.Status.Should().Be(OrderStatus.Paid);
        fixture.Entitlements.VerifyNoOtherCalls();
        fixture.Transaction.RollbackCalled.Should().BeTrue();
    }

    [Fact]
    public async Task SettleAsync_InfrastructureFailureDuringFulfilment_PropagatesForRedelivery()
    {
        var order = OrderTestFactory.CreatePendingOrder();
        OrderTestFactory.AddLineItem(order, Guid.NewGuid(), "Starter course", 40m);
        var paymentId = Guid.NewGuid();
        order.MarkAsPaidPendingFulfillment(paymentId, "pi_confirmed");
        var fixture = CreateHarness(order, isSettled: true);
        fixture.Repository
            .Setup(repo => repo.SaveChangesAsync(It.IsAny<CancellationToken>()))
            .ThrowsAsync(new InvalidOperationException("transient database failure"));

        var act = () => fixture.Handler.SettleAsync(SettledPayment(order, paymentId), CancellationToken.None);

        await act.Should().ThrowAsync<InvalidOperationException>()
            .WithMessage("transient database failure");
        fixture.Transaction.RollbackCalled.Should().BeTrue();
    }

    [Fact]
    public async Task SettleAsync_InfrastructureFailureWhileMarkingPaid_PropagatesBeforeAnyFulfilment()
    {
        // Nothing was granted when the save failed, so there is nothing to roll back; the
        // redelivered event finds the order as it was and starts over.
        var order = OrderTestFactory.CreatePendingOrder();
        OrderTestFactory.AddLineItem(order, Guid.NewGuid(), "Starter course", 40m);
        var fixture = CreateHarness(order, isSettled: true);
        fixture.Repository
            .Setup(repo => repo.SaveChangesAsync(It.IsAny<CancellationToken>()))
            .ThrowsAsync(new InvalidOperationException("transient database failure"));

        var act = () => fixture.Handler.SettleAsync(SettledPayment(order, Guid.NewGuid()), CancellationToken.None);

        await act.Should().ThrowAsync<InvalidOperationException>()
            .WithMessage("transient database failure");
        fixture.DbContext.Verify(db => db.BeginTransactionAsync(It.IsAny<CancellationToken>()), Times.Never);
        fixture.Entitlements.VerifyNoOtherCalls();
    }

    private static ProviderSettledOrderPayment SettledPayment(Order order, Guid paymentId) =>
        new(order.Id, order.TenantId!.Value, paymentId, "pi_confirmed");

    private sealed record Harness(
        ProviderSettledOrderHandler Handler,
        Mock<IOrderRepository> Repository,
        Mock<IEntitlementService> Entitlements,
        Mock<IApplicationDbContext> DbContext,
        RecordingDbContextTransaction Transaction);

    private static Harness CreateHarness(Order? order, bool isSettled, bool grantSucceeds = true)
    {
        var repository = new Mock<IOrderRepository>();
        if (order is not null)
        {
            repository.Setup(repo => repo.GetWithLineItemsAsync(order.Id, It.IsAny<CancellationToken>()))
                .ReturnsAsync(order);
            repository.Setup(repo => repo.UpdateAsync(order, It.IsAny<CancellationToken>()))
                .Returns(Task.CompletedTask);
            repository.Setup(repo => repo.SaveChangesAsync(It.IsAny<CancellationToken>()))
                .Returns(Task.CompletedTask);
        }

        var entitlements = new Mock<IEntitlementService>();
        entitlements.Setup(service => service.GrantEntitlementAsync(
                It.IsAny<Guid>(),
                It.IsAny<Guid>(),
                It.IsAny<ProductAcquisitionType>(),
                It.IsAny<decimal>(),
                It.IsAny<string>(),
                null,
                It.IsAny<Guid?>(),
                It.IsAny<CancellationToken>()))
            .ReturnsAsync((Guid userId, Guid productId, ProductAcquisitionType acquisitionType, decimal pricePaid, string _, DateTime? _, Guid? _, CancellationToken _) =>
                grantSucceeds
                    ? EntitlementResult.Succeeded(new UserProduct
                    {
                        Id = Guid.NewGuid(),
                        ProductId = productId,
                        UserId = userId,
                        AcquisitionType = acquisitionType,
                        PricePaid = pricePaid,
                        TenantId = order?.TenantId
                    })
                    : EntitlementResult.Failed("grant refused"));

        var transaction = new RecordingDbContextTransaction();
        var dbContext = new Mock<IApplicationDbContext>();
        dbContext.Setup(db => db.BeginTransactionAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(transaction);

        var handler = new ProviderSettledOrderHandler(
            repository.Object, entitlements.Object, dbContext.Object, OrderTestFactory.CreatePaymentAuthority(isSettled));
        return new Harness(handler, repository, entitlements, dbContext, transaction);
    }
}
