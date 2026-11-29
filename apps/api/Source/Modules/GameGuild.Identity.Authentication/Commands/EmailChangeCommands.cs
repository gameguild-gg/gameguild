using GameGuild.CQRS;

namespace GameGuild.Identity.Authentication;

/// <summary>
///     Asks to change a signed-in account's email (#1380, part D.3). The user id comes
///     from the authenticated context, never from the body.
/// </summary>
public sealed record RequestEmailChangeCommand(Guid UserId, string NewEmail, string CurrentPassword) : ICommand<EmailChangeResponse>;

public sealed class RequestEmailChangeCommandHandler(IEmailChangeService service) :
    ICommandHandler<RequestEmailChangeCommand, EmailChangeResponse>
{
    public Task<EmailChangeResponse> Handle(RequestEmailChangeCommand command, CancellationToken cancellationToken) =>
        service.RequestAsync(command.UserId, command.NewEmail, command.CurrentPassword, cancellationToken);
}

/// <summary>Confirms a requested email change with the code sent to the new address.</summary>
public sealed record ConfirmEmailChangeCommand(Guid UserId, string Code) : ICommand<EmailChangeConfirmation>;

public sealed class ConfirmEmailChangeCommandHandler(IEmailChangeService service) :
    ICommandHandler<ConfirmEmailChangeCommand, EmailChangeConfirmation>
{
    public Task<EmailChangeConfirmation> Handle(ConfirmEmailChangeCommand command, CancellationToken cancellationToken) =>
        service.ConfirmAsync(command.UserId, command.Code, cancellationToken);
}
