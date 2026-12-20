using System.Runtime.CompilerServices;
using GameGuild.Identity.Authentication;

namespace GameGuild.API.Core.Security;

/// <summary>Hashes the password of a local sign-up before the transaction of its command opens.</summary>
internal sealed class PasswordHashPreparation(IPasswordHasher passwordHasher) : IPasswordHashPreparation
{
    // Keyed by the command itself: the hash dies with it, and no request can read the hash of another.
    private static readonly ConditionalWeakTable<object, string> Hashes = new();

    public bool CanPrepare(object request) => request is LocalSignUpCommand;

    public ValueTask PrepareAsync(object request, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        Hashes.AddOrUpdate(request, passwordHasher.HashPassword(((LocalSignUpCommand)request).Password));
        return ValueTask.CompletedTask;
    }

    public string? GetPreparedHash(object request) => Hashes.TryGetValue(request, out var hash) ? hash : null;
}
