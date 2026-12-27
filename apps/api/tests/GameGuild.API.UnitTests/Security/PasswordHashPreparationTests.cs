using FluentAssertions;
using GameGuild.API.Core.Security;
using GameGuild.Identity.Authentication;
using Moq;

namespace GameGuild.API.UnitTests.Security;

public sealed class PasswordHashPreparationTests
{
    private readonly Mock<IPasswordHasher> _hasher = new();

    private readonly LocalSignUpCommand _command = new()
    {
        Email = "person@example.test",
        Username = "person",
        Password = "a-password-of-nine-words"
    };

    public PasswordHashPreparationTests()
    {
        _hasher.Setup(hasher => hasher.HashPassword(_command.Password)).Returns("$2a$12$prepared");
    }

    [Fact]
    public async Task PrepareAsync_ForASignUp_RemembersTheHashOfItsPassword()
    {
        var preparation = new PasswordHashPreparation(_hasher.Object);

        preparation.CanPrepare(_command).Should().BeTrue();
        await preparation.PrepareAsync(_command, CancellationToken.None);

        preparation.GetPreparedHash(_command).Should().Be("$2a$12$prepared");
        _hasher.Verify(hasher => hasher.HashPassword(_command.Password), Times.Once);
    }

    [Fact]
    public void CanPrepare_ForAnotherCommand_IsFalseAndNothingIsHashed()
    {
        var preparation = new PasswordHashPreparation(_hasher.Object);
        var other = new object();

        preparation.CanPrepare(other).Should().BeFalse();
        preparation.GetPreparedHash(other).Should().BeNull();
        _hasher.Verify(hasher => hasher.HashPassword(It.IsAny<string>()), Times.Never);
    }

    [Fact]
    public async Task GetPreparedHash_ForAnotherCommand_IsNull()
    {
        var preparation = new PasswordHashPreparation(_hasher.Object);
        await preparation.PrepareAsync(_command, CancellationToken.None);

        // The hash is bound to the one command it was computed for.
        preparation.GetPreparedHash(new LocalSignUpCommand { Password = _command.Password }).Should().BeNull();
    }

    [Fact]
    public async Task PrepareAsync_WhenTheRequestIsCancelled_ThrowsWithoutHashing()
    {
        var preparation = new PasswordHashPreparation(_hasher.Object);
        using var cancellation = new CancellationTokenSource();
        cancellation.Cancel();

        var act = async () => await preparation.PrepareAsync(_command, cancellation.Token);

        await act.Should().ThrowAsync<OperationCanceledException>();
        _hasher.Verify(hasher => hasher.HashPassword(It.IsAny<string>()), Times.Never);
    }
}
