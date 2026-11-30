using GameGuild.CQRS;
using Microsoft.EntityFrameworkCore;

namespace GameGuild.Commerce.Subscriptions;

/// <summary>
///     Handler for PauseSubscriptionCommand.
///     Note: Uses Suspend() method since the entity doesn't have dedicated pause properties.
///     Pause reason is stored in metadata.
/// </summary>
public sealed class PauseSubscriptionHandler(IApplicationDbContext context)
    : ICommandHandler<PauseSubscriptionCommand>
{
    public async Task<Unit> Handle(PauseSubscriptionCommand request, CancellationToken cancellationToken)
    {
        var subscription = await context.Set<Subscription>()
            .FirstOrDefaultAsync(s => s.Id == request.SubscriptionId, cancellationToken)
            ?? throw new EntityNotFoundException("Subscription", request.SubscriptionId);

        // Pausing suspends: the status turns to Suspended and automatic renewal turns off.
        // An overdue subscription is refused (issue #1429): suspended, it could then be
        // resumed as Active with nothing paid.
        SubscriptionLifecycleGuard.EnsureNotOverdue(subscription);
        subscription.Suspend(request.Reason);

        await context.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return Unit.Value;
    }
}
