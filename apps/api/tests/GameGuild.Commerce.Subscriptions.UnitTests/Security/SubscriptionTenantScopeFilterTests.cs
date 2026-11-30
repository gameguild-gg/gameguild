using FluentAssertions;
using GameGuild.CQRS;
using GameGuild.Identity.Context.Actors;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Abstractions;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Moq;
using Xunit;

namespace GameGuild.Commerce.Subscriptions.UnitTests.Security;

public sealed class SubscriptionTenantScopeFilterTests
{
    [Fact]
    public async Task LeavesARequestWithoutASubscriptionIdAlone()
    {
        var sender = new Mock<ISender>(MockBehavior.Strict);
        var context = CreateContext(subscriptionId: null);

        await CreateFilter(sender.Object, ActorContext.Anonymous).OnAuthorizationAsync(context);

        context.Result.Should().BeNull();
        context.HttpContext.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task AnswersNotFound_WhenTheSubscriptionDoesNotExist()
    {
        var subscriptionId = Guid.NewGuid();
        var sender = new Mock<ISender>();
        sender
            .Setup(service => service.Send(
                It.Is<GetSubscriptionByIdQuery>(query => query.SubscriptionId == subscriptionId),
                It.IsAny<CancellationToken>()))
            .ReturnsAsync((Subscription?)null);
        var context = CreateContext(subscriptionId);

        await CreateFilter(sender.Object, Authenticated(Guid.NewGuid())).OnAuthorizationAsync(context);

        context.Result.Should().BeOfType<NotFoundResult>();
        context.HttpContext.Items.Should().BeEmpty();
        sender.VerifyAll();
    }

    [Fact]
    public async Task AnswersNotFound_WhenTheSubscriptionBelongsToAnotherTenant()
    {
        var subscription = CreateSubscription(Guid.NewGuid());
        var context = CreateContext(subscription.Id);

        await CreateFilter(SenderReturning(subscription).Object, Authenticated(Guid.NewGuid())).OnAuthorizationAsync(context);

        context.Result.Should().BeOfType<NotFoundResult>();
        context.HttpContext.Items.Should().NotContainKey(SubscriptionTenantScopeFilter.ItemKey);
    }

    [Fact]
    public async Task AnswersBadRequest_WhenTheCallerHasNoTenant()
    {
        var subscription = CreateSubscription(Guid.NewGuid());
        var context = CreateContext(subscription.Id);

        await CreateFilter(SenderReturning(subscription).Object, Authenticated(null)).OnAuthorizationAsync(context);

        context.Result.Should().BeOfType<BadRequestObjectResult>();
        context.HttpContext.Items.Should().NotContainKey(SubscriptionTenantScopeFilter.ItemKey);
    }

    [Fact]
    public async Task LetsASystemAdministratorWithoutATenantThrough()
    {
        var subscription = CreateSubscription(Guid.NewGuid());
        var context = CreateContext(subscription.Id);

        await CreateFilter(SenderReturning(subscription).Object, Authenticated(null, "SystemAdmin")).OnAuthorizationAsync(context);

        context.Result.Should().BeNull();
        context.HttpContext.Items[SubscriptionTenantScopeFilter.ItemKey].Should().BeSameAs(subscription);
    }

    [Fact]
    public async Task LetsTheOwningTenantThrough_AndKeepsTheSubscriptionOnTheRequest()
    {
        var subscription = CreateSubscription(Guid.NewGuid());
        var context = CreateContext(subscription.Id);

        await CreateFilter(SenderReturning(subscription).Object, Authenticated(subscription.TenantId!.Value)).OnAuthorizationAsync(context);

        context.Result.Should().BeNull();
        context.HttpContext.Items[SubscriptionTenantScopeFilter.ItemKey].Should().BeSameAs(subscription);
    }

    [Fact]
    public void AddSubscriptionsModule_RegistersTheScopeAsAGlobalFilter()
    {
        // Global, keyed on the route parameter: every endpoint addressed by a
        // subscription id is scoped, and one added later cannot forget it.
        var services = new ServiceCollection();
        services.AddSubscriptionsModule();

        using var provider = services.BuildServiceProvider();
        var filters = provider.GetRequiredService<IOptions<MvcOptions>>().Value.Filters;

        filters.OfType<TypeFilterAttribute>()
            .Should().Contain(filter => filter.ImplementationType == typeof(SubscriptionTenantScopeFilter));
    }

    private static SubscriptionTenantScopeFilter CreateFilter(ISender sender, ActorContext actorContext)
    {
        var accessor = new Mock<IActorContextAccessor>();
        accessor.Setup(a => a.ActorContext).Returns(actorContext);
        return new SubscriptionTenantScopeFilter(sender, accessor.Object);
    }

    private static Mock<ISender> SenderReturning(Subscription subscription)
    {
        var sender = new Mock<ISender>();
        sender
            .Setup(service => service.Send(It.IsAny<GetSubscriptionByIdQuery>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(subscription);
        return sender;
    }

    private static AuthorizationFilterContext CreateContext(object? subscriptionId)
    {
        var routeData = new RouteData();
        if (subscriptionId is not null)
        {
            routeData.Values.Add(SubscriptionTenantScopeFilter.RouteParameterName, subscriptionId);
        }

        return new AuthorizationFilterContext(
            new ActionContext(new DefaultHttpContext(), routeData, new ActionDescriptor()),
            []);
    }

    private static ActorContext Authenticated(Guid? tenantId, params string[] roles)
    {
        return new ActorContext
        {
            ActorKind = ActorKind.User,
            SubjectId = Guid.NewGuid().ToString(),
            TenantId = tenantId,
            Roles = new HashSet<string>(roles),
            Permissions = new HashSet<string>(),
            TypedAttributes = ActorAttributes.Empty,
            AuthScheme = "Test",
            IsAuthenticated = true
        };
    }

    private static Subscription CreateSubscription(Guid tenantId)
    {
        var subscription = new Subscription(
            tenantId,
            Guid.NewGuid(),
            Guid.NewGuid(),
            BillingCycle.Monthly,
            new Money(29.99m, "USD"),
            DateTime.UtcNow,
            null);

        typeof(Subscription).GetProperty(nameof(Subscription.Id))!.SetValue(subscription, Guid.NewGuid());
        return subscription;
    }
}
