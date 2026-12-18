using FluentAssertions;
using Moq;
using Xunit;

namespace GameGuild.Identity.Users.UnitTests.Commands;

/// <summary>
///     Regression tests for durable-event correlation on user commands. The handlers
///     previously stamped their UserCreated/UserDeleted events with a fresh Guid
///     instead of the operation context correlation id, so the outbox validator
///     rejected every create/delete with a 500.
/// </summary>
public class CreateUserCommandHandlerCorrelationTests
{
    [Fact]
    public async Task Handle_WithOperationContext_UsesItsCorrelationAndCausationIds()
    {
        var correlationId = Guid.NewGuid();
        var causationId = Guid.NewGuid();
        var operationContext = new GameGuild.UseCaseOperationContext(
            OperationCode: "identity.users.create-user",
            CommandType: nameof(GameGuild.Identity.Users.CreateUserCommand),
            TenantId: Guid.NewGuid(),
            ActorId: Guid.NewGuid(),
            CorrelationId: correlationId,
            CausationId: causationId);
        var accessor = new Mock<GameGuild.IUseCaseOperationContextAccessor>();
        accessor.SetupGet(x => x.Current).Returns(operationContext);

        User? captured = null;
        var repository = new Mock<IUserRepository>();
        repository
            .Setup(x => x.AddAsync(It.IsAny<User>(), It.IsAny<CancellationToken>()))
            .Callback<User, CancellationToken>((user, _) => captured = user)
            .Returns(Task.CompletedTask);
        repository
            .Setup(x => x.SaveChangesAsync(It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask);

        var handler = new CreateUserCommandHandler(repository.Object, accessor.Object);
        var command = new CreateUserCommand(
            Email: "correlation@example.com",
            Name: "Correlation Test",
            PhoneNumber: null);

        await handler.Handle(command, CancellationToken.None);

        captured.Should().NotBeNull();
        var integrationEvent = captured!.IntegrationEvents.Should().ContainSingle().Subject;
        integrationEvent.CorrelationId.Should().Be(correlationId);
        integrationEvent.CausationId.Should().Be(causationId);
    }

    [Fact]
    public async Task Handle_WithoutOperationContext_StillStampsACorrelationId()
    {
        User? captured = null;
        var repository = new Mock<IUserRepository>();
        repository
            .Setup(x => x.AddAsync(It.IsAny<User>(), It.IsAny<CancellationToken>()))
            .Callback<User, CancellationToken>((user, _) => captured = user)
            .Returns(Task.CompletedTask);
        repository
            .Setup(x => x.SaveChangesAsync(It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask);

        var handler = new CreateUserCommandHandler(repository.Object);
        var command = new CreateUserCommand(
            Email: "fallback@example.com",
            Name: "Fallback Test",
            PhoneNumber: null);

        await handler.Handle(command, CancellationToken.None);

        captured.Should().NotBeNull();
        var integrationEvent = captured!.IntegrationEvents.Should().ContainSingle().Subject;
        integrationEvent.CorrelationId.Should().NotBe(Guid.Empty);
    }
}
