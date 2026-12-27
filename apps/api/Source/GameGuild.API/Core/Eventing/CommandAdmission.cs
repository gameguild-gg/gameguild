using System.Diagnostics;
using System.Globalization;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;

namespace GameGuild.API.Eventing;

/// <summary>How many commands of a use case run at the same time, and what happens with the others.</summary>
public sealed class CommandAdmissionOptions
{
    public const string SectionName = "InfrastructureLayer:Database:CommandAdmission";

    /// <summary>
    ///     Connections of the pool that command transactions never take: left for resolving
    ///     the tenant of a request, for reads and for the background services. Default 2.
    /// </summary>
    public int ReservedConnections { get; set; } = 2;

    /// <summary>
    ///     Commands running at the same time. Zero (the default) is the size of the pool
    ///     minus <see cref="ReservedConnections" />, so that a full set of them leaves those
    ///     connections to everything else.
    /// </summary>
    public int MaxInFlightCommands { get; set; }

    /// <summary>
    ///     How long a command may wait for its turn before its request is answered 503 with
    ///     the delay after which to send it again. Default 10 seconds.
    /// </summary>
    public int QueueWaitSeconds { get; set; } = 10;

    /// <summary>Commands allowed to wait at the same time, whatever their expected wait. Default 1000.</summary>
    public int MaxWaitingCommands { get; set; } = 1000;
}

/// <summary>
///     Bounds the commands of a use case that run at the same time.
/// </summary>
/// <remarks>
///     <para>
///         A command holds a pooled connection for as long as its transaction is open. Without
///         a limit, a burst of requests takes every connection of the pool; the next request
///         fails to resolve its tenant, the services the running commands write through in a
///         scope of their own find no connection, and every request ends with a 500 after the
///         timeout of the pool. With a limit, the pool always has a connection for everything
///         that is not a command transaction.
///     </para>
///     <para>
///         A command that cannot start at once waits, but only while it is still expected to
///         start within the configured delay. Past that the request is answered at once, so
    ///         that no request spends the whole delay to end as a failure. A command of the server
    ///         itself has no request to answer: it waits for its turn (see
    ///         <see cref="WaitForTurnAsync" />).
///     </para>
/// </remarks>
internal sealed class CommandAdmission
{
    // Until commands have been measured, a command is assumed to take a quarter of a second.
    private const double FirstHoldMilliseconds = 250;

    // Shed requests are reported together: one warning per request would be a flood of them,
    // written exactly when the server is least able to write.
    private const int SummaryIntervalMilliseconds = 10_000;

    private static int InFlightLimitOf(int pool, CommandAdmissionOptions options) =>
        options.MaxInFlightCommands > 0
            ? options.MaxInFlightCommands
            : Math.Max(1, pool - Math.Clamp(options.ReservedConnections, 0, Math.Max(0, pool - 1)));

    private readonly object _statistics = new();
    private readonly ILogger<CommandAdmission>? _logger;
    private readonly int _inFlightLimit;
    private readonly TimeSpan _waitBudget;
    private readonly int _maxWaiting;
    private readonly SemaphoreSlim _slots;
    private int _waiting;
    private double _averageHoldMilliseconds = FirstHoldMilliseconds;
    private double _averagePreparationMilliseconds;
    private double _averageConnectionWaitMilliseconds;
    private long _shed;
    private long _shedAtLastSummary;
    private long _lastSummaryAt;

    public CommandAdmission(int poolSize, CommandAdmissionOptions options, ILogger<CommandAdmission>? logger = null)
    {
        _logger = logger;
        _inFlightLimit = InFlightLimitOf(poolSize, options);
        _waitBudget = TimeSpan.FromSeconds(Math.Max(0, options.QueueWaitSeconds));
        _maxWaiting = Math.Max(0, options.MaxWaitingCommands);
        _slots = new SemaphoreSlim(_inFlightLimit, _inFlightLimit);

        logger?.LogInformation(
            "Commands admitted: at most {InFlightLimit} at the same time of a pool of {PoolSize} connections; a request waits up to {WaitSeconds} s for its turn",
            _inFlightLimit,
            poolSize,
            _waitBudget.TotalSeconds);
    }

    /// <summary>
    ///     Marks the response of a request that is answered 503 now, before the exception
    ///     middleware writes it: the request log then tells a request that was shed from one
    ///     that failed.
    /// </summary>
    public static void MarkAnswer(HttpContext context, ServerBusyException busy)
    {
        context.Response.StatusCode = StatusCodes.Status503ServiceUnavailable;
        context.Response.Headers.RetryAfter = ((int)Math.Ceiling(busy.RetryAfter.TotalSeconds)).ToString(CultureInfo.InvariantCulture);
    }

    /// <summary>
    ///     True when every turn is taken and one more command would not start within its
    ///     delay. A state-changing request that arrives then is answered before it takes a
    ///     connection of the pool to resolve its tenant.
    /// </summary>
    public bool IsSaturated
    {
        get
        {
            lock (_statistics)
            {
                return IsSaturatedUnsafe();
            }
        }
    }

    /// <summary>The delay to answer with when a request cannot be served now.</summary>
    public int RetryAfterSeconds()
    {
        lock (_statistics)
        {
            return SecondsToRetryAfter(ExpectedWaitMillisecondsUnsafe(Volatile.Read(ref _waiting)));
        }
    }

    /// <summary>
    ///     Counts a request that is answered 503 now and returns the exception that answers
    ///     it, for the requests shed before they reach the command pipeline.
    /// </summary>
    public ServerBusyException Shed() => ShedRequest();

    /// <summary>The limits in force and what the last commands took, for logs and tests.</summary>
    public CommandAdmissionSnapshot Snapshot()
    {
        lock (_statistics)
        {
            return new CommandAdmissionSnapshot(
                _inFlightLimit,
                _waitBudget.TotalSeconds,
                Volatile.Read(ref _waiting),
                _slots.CurrentCount,
                Math.Round(_averageHoldMilliseconds),
                Math.Round(_averagePreparationMilliseconds),
                Math.Round(_averageConnectionWaitMilliseconds),
                Interlocked.Read(ref _shed));
        }
    }

    /// <summary>
    ///     Takes a slot for a command, waiting for one while the command is still expected to
    ///     start in time; otherwise throws <see cref="ServerBusyException" /> at once. The
    ///     returned object releases the slot when disposed.
    /// </summary>
    public async Task<IDisposable> EnterAsync(CancellationToken cancellationToken)
    {
        if (IsSaturated)
        {
            throw ShedRequest();
        }

        Interlocked.Increment(ref _waiting);
        try
        {
            var entered = _waitBudget == TimeSpan.Zero
                ? await _slots.WaitAsync(TimeSpan.Zero, cancellationToken).ConfigureAwait(false)
                : await _slots.WaitAsync(_waitBudget, cancellationToken).ConfigureAwait(false);
            if (!entered)
            {
                throw ShedRequest();
            }
        }
        finally
        {
            Interlocked.Decrement(ref _waiting);
        }

        return new Slot(this, Stopwatch.StartNew());
    }

    /// <summary>
    ///     Takes a slot for a command of the server itself (a background service, a flow
    ///     detached from its request): it waits for one as long as the load lasts, because
    ///     there is no request to answer and its work is not lost. The returned object
    ///     releases the slot when disposed.
    /// </summary>
    public async Task<IDisposable> WaitForTurnAsync(CancellationToken cancellationToken)
    {
        Interlocked.Increment(ref _waiting);
        try
        {
            await _slots.WaitAsync(cancellationToken).ConfigureAwait(false);
        }
        finally
        {
            Interlocked.Decrement(ref _waiting);
        }

        return new Slot(this, Stopwatch.StartNew());
    }

    /// <summary>Records how long an admitted command worked before it opened its transaction.</summary>
    public void ObservePreparation(TimeSpan elapsed)
    {
        lock (_statistics)
        {
            _averagePreparationMilliseconds += (elapsed.TotalMilliseconds - _averagePreparationMilliseconds) / 16;
        }
    }

    /// <summary>
    ///     Records how long an admitted command waited for the connection of its transaction.
    ///     It should be nothing: the limit leaves a connection of the pool for every command
    ///     it admits. A number that grows says something else is taking them.
    /// </summary>
    public void ObserveConnectionWait(TimeSpan elapsed)
    {
        lock (_statistics)
        {
            _averageConnectionWaitMilliseconds += (elapsed.TotalMilliseconds - _averageConnectionWaitMilliseconds) / 16;
        }
    }

    // The caller holds the statistics lock.
    private bool IsSaturatedUnsafe() =>
        _slots.CurrentCount == 0
        && (ExpectedWaitMillisecondsUnsafe(Volatile.Read(ref _waiting)) > _waitBudget.TotalMilliseconds
            || Volatile.Read(ref _waiting) >= _maxWaiting);

    private ServerBusyException ShedRequest()
    {
        int retryAfter;
        long shedSoFar;
        long shedSinceLastSummary;
        lock (_statistics)
        {
            retryAfter = SecondsToRetryAfter(ExpectedWaitMillisecondsUnsafe(Volatile.Read(ref _waiting)));
            shedSoFar = Interlocked.Increment(ref _shed);
            var now = Environment.TickCount64;
            if (now - _lastSummaryAt < SummaryIntervalMilliseconds)
            {
                return new ServerBusyException(retryAfter);
            }

            _lastSummaryAt = now;
            shedSinceLastSummary = shedSoFar - _shedAtLastSummary;
            _shedAtLastSummary = shedSoFar;
        }

        _logger?.LogWarning(
            "Answered {ShedCount} requests with 503 in the last {Seconds} s: {InFlightLimit} commands in flight, {Waiting} waiting, a command takes {AverageHoldMilliseconds} ms on average, retry after {RetryAfterSeconds} s",
            shedSinceLastSummary,
            SummaryIntervalMilliseconds / 1000,
            _inFlightLimit,
            Volatile.Read(ref _waiting),
            Snapshot().AverageHoldMilliseconds,
            retryAfter);
        return new ServerBusyException(retryAfter);
    }

    // The command waits for the commands ahead of it, served by all the slots at once.
    // The caller holds the statistics lock.
    private double ExpectedWaitMillisecondsUnsafe(int waiting) =>
        (waiting + 1) * _averageHoldMilliseconds / _inFlightLimit;

    private static int SecondsToRetryAfter(double expectedWaitMilliseconds) =>
        (int)Math.Clamp(Math.Ceiling(expectedWaitMilliseconds / 1000), 1, 3600);

    private void Release(Stopwatch hold)
    {
        // A moving average over the last sixteen commands: a change of the load shows quickly,
        // a single slow command does not move it much.
        lock (_statistics)
        {
            _averageHoldMilliseconds += (hold.Elapsed.TotalMilliseconds - _averageHoldMilliseconds) / 16;
        }

        _slots.Release();
    }

    private sealed class Slot(CommandAdmission admission, Stopwatch hold) : IDisposable
    {
        private int _released;

        // Disposing twice must not give the turn to two commands.
        public void Dispose()
        {
            if (Interlocked.Exchange(ref _released, 1) == 0)
            {
                admission.Release(hold);
            }
        }
    }
}

/// <summary>The limits of a <see cref="CommandAdmission" /> and what the last commands took.</summary>
public sealed record CommandAdmissionSnapshot(
    int InFlightLimit,
    double WaitSeconds,
    int Waiting,
    int Available,
    double AverageHoldMilliseconds,
    double AveragePreparationMilliseconds,
    double AverageConnectionWaitMilliseconds,
    long Shed);
