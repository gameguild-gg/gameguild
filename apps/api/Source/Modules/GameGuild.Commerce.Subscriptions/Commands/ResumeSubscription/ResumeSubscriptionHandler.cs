using GameGuild.CQRS;
using Microsoft.EntityFrameworkCore;

namespace GameGuild.Commerce.Subscriptions;

/// <summary>
///     Handler for ResumeSubscriptionCommand.
///     Note: Uses Reactivate() method since the entity doesn't have dedicated pause properties.
/// </summary>
public sealed class ResumeSubscriptionHandler(IApplicationDbContext context)
    : ICommandHandler<ResumeSubscriptionCommand>
{
    public async Task<Unit> Handle(ResumeSubscriptionCommand request, CancellationToken cancellationToken)
    {
        var subscription = await context.Set<Subscription>()
            .FirstOrDefaultAsync(s => s.Id == request.SubscriptionId, cancellationToken)
            ?? throw new EntityNotFoundException("Subscription", request.SubscriptionId);

        // Only a suspended subscription resumes, and never one suspended over a payment:
        // that suspension is lifted by a successful recovery payment and by nothing else (#1429).
        SubscriptionLifecycleGuard.EnsureResumable(subscription);
        subscription.Reactivate();

        await context.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return Unit.Value;
    }
}
