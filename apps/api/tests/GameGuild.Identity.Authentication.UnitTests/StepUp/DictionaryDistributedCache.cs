using System.Text;
using FluentAssertions;
using Microsoft.Extensions.Caching.Distributed;

namespace GameGuild.Identity.Authentication.UnitTests.StepUp;

/// <summary>
///     An in-memory <see cref="IDistributedCache"/> for tests of code that keeps
///     its state where every node can see it.
/// </summary>
internal sealed class DictionaryDistributedCache : IDistributedCache
{
    private readonly Dictionary<string, byte[]> _entries = [];

    /// <summary>The number of entries held.</summary>
    internal int Count => _entries.Count;

    /// <summary>Whether an entry exists whose key contains the given fragment.</summary>
    internal bool Contains(string keyFragment) =>
        _entries.Keys.Any(key => key.Contains(keyFragment, StringComparison.Ordinal));

    /// <summary>
    ///     The payload stored under the one key that belongs to the given id and is
    ///     not a throttle entry, as text.
    /// </summary>
    internal string Entry(Guid id)
    {
        var suffix = id.ToString("N");
        return Encoding.UTF8.GetString(_entries.Should().ContainSingle(entry =>
                entry.Key.EndsWith(suffix, StringComparison.Ordinal) &&
                !entry.Key.Contains("throttle", StringComparison.Ordinal))
            .Which.Value);
    }

    public byte[]? Get(string key) => _entries.TryGetValue(key, out var value) ? value : null;

    public Task<byte[]?> GetAsync(string key, CancellationToken token = default) => Task.FromResult(Get(key));

    public void Set(string key, byte[] value, DistributedCacheEntryOptions options) => _entries[key] = value;

    public Task SetAsync(string key, byte[] value, DistributedCacheEntryOptions options, CancellationToken token = default)
    {
        Set(key, value, options);
        return Task.CompletedTask;
    }

    public void Refresh(string key)
    {
    }

    public Task RefreshAsync(string key, CancellationToken token = default) => Task.CompletedTask;

    public void Remove(string key) => _entries.Remove(key);

    public Task RemoveAsync(string key, CancellationToken token = default)
    {
        Remove(key);
        return Task.CompletedTask;
    }
}
