using System.Reflection;
using FluentAssertions;
using GameGuild.Identity.Authorization;
using Xunit;

namespace GameGuild.Commerce.Subscriptions.UnitTests;

/// <summary>
///     Creating and activating a subscription are back-office operations (issue #1434): an
///     authenticated member of a tenant must not be able to mint a paid plan's subscription
///     with nothing paid, nor activate it. The actions that are the buyer's own stay open.
/// </summary>
public class SubscriptionWritePermissionTests
{
    [Theory]
    [InlineData(typeof(SubscriptionsController), nameof(SubscriptionsController.CreateSubscription))]
    [InlineData(typeof(BillingSubscriptionsController), nameof(BillingSubscriptionsController.CreateBillingSubscription))]
    [InlineData(typeof(SubscriptionLifecycleController), nameof(SubscriptionLifecycleController.ActivateSubscription))]
    public void CreatingOrActivating_RequiresThePermissionThatConfiguresMonetization(Type controller, string actionName)
    {
        var attribute = controller.GetMethod(actionName)!.GetCustomAttribute<RequirePermissionAttribute>();

        attribute!.PermissionName.Should().Be(MonetizationPermission.Keys.Configure);
    }

    [Theory]
    [InlineData(nameof(SubscriptionLifecycleController.CancelSubscription))]
    [InlineData(nameof(SubscriptionLifecycleController.SetSubscriptionAutoRenew))]
    [InlineData(nameof(SubscriptionLifecycleController.PauseSubscription))]
    [InlineData(nameof(SubscriptionLifecycleController.ResumeSubscription))]
    public void TheBuyersOwnActions_RequireNoPermission(string actionName)
    {
        // Cancel, automatic renewal, pause and resume are the buyer's by design (#1430, #1431).
        typeof(SubscriptionLifecycleController).GetMethod(actionName)!.GetCustomAttribute<RequirePermissionAttribute>().Should().BeNull();
    }
}
