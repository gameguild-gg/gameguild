using FluentAssertions;
using GameGuild;
using GameGuild.API.Eventing;

namespace GameGuild.API.UnitTests.Eventing;

public sealed class CommandAdmissionTests
{
    [Fact]
    public async Task EnterAsync_WhenACommandIsAdmitted_ReleasesItsSlotWhenDisposed()
    {
        // Given the limit of a pool of ten connections with two reserved
        var admission = new CommandAdmission(10, new CommandAdmissionOptions());
        admission.Snapshot().InFlightLimit.Should().Be(8);

        // When eight commands are admitted
        var slots = new List<IDisposable>();
        for (var index = 0; index < 8; index++)
        {
            slots.Add(await admission.EnterAsync(CancellationToken.None));
        }

        // Then the pool keeps two connections for everything that is not a command
        admission.Snapshot().Available.Should().Be(0);
        slots[3].Dispose();
        admission.Snapshot().Available.Should().Be(1);
        using var again = await admission.EnterAsync(CancellationToken.None);
        admission.Snapshot().Available.Should().Be(0);
    }

    [Fact]
    public async Task EnterAsync_WhenNoWaitingIsAllowed_AndNoSlotIsFree_AnswersBusyAtOnce()
    {
        var admission = new CommandAdmission(3, new CommandAdmissionOptions { QueueWaitSeconds = 0 });
        using var slot = await admission.EnterAsync(CancellationToken.None);
        var clock = System.Diagnostics.Stopwatch.StartNew();

        var act = () => admission.EnterAsync(CancellationToken.None);

        (await act.Should().ThrowAsync<ServerBusyException>()).Which.RetryAfter.Should().BeGreaterThanOrEqualTo(TimeSpan.FromSeconds(1));
        clock.Elapsed.Should().BeLessThan(TimeSpan.FromSeconds(1));
        admission.Snapshot().Waiting.Should().Be(0);
    }

    [Fact]
    public async Task EnterAsync_WhenTheWaitEndsWithoutASlot_AnswersBusy()
    {
        var admission = new CommandAdmission(1, new CommandAdmissionOptions { QueueWaitSeconds = 1 });
        using var slot = await admission.EnterAsync(CancellationToken.None);

        var act = () => admission.EnterAsync(CancellationToken.None);

        (await act.Should().ThrowAsync<ServerBusyException>()).Which.RetryAfter.Should().Be(TimeSpan.FromSeconds(1));
    }

    [Fact]
    public async Task EnterAsync_WhenACommandWouldWaitLongerThanItsBudget_IsNotQueuedAtAll()
    {
        // Given one command in flight, a budget of two seconds, and eight commands already
        // waiting: with a command assumed to take 250 ms, a ninth would wait 2.25 s.
        var admission = new CommandAdmission(1, new CommandAdmissionOptions { QueueWaitSeconds = 2 });
        using var slot = await admission.EnterAsync(CancellationToken.None);
        // A waiter is counted as soon as it asks: the call returns a task that waits.
        var waiting = Enumerable.Range(0, 8)
            .Select(_ => admission.EnterAsync(CancellationToken.None))
            .ToList();
        admission.Snapshot().Waiting.Should().Be(8);
        var clock = System.Diagnostics.Stopwatch.StartNew();

        // When one more command arrives
        var act = () => admission.EnterAsync(CancellationToken.None);

        // Then it is answered at once, with the delay after which to come back
        (await act.Should().ThrowAsync<ServerBusyException>()).Which.RetryAfter.Should().Be(TimeSpan.FromSeconds(3));
        clock.Elapsed.Should().BeLessThan(TimeSpan.FromSeconds(1));

        // Cleanup: the waiting commands take the slot in turn and give it back at once.
        slot.Dispose();
        await Task.WhenAll(waiting.Select(async waiter =>
        {
            using var turn = await waiter;
        }));
    }

    [Fact]
    public async Task EnterAsync_AfterCommandsRan_LearnsHowLongTheyTake()
    {
        var admission = new CommandAdmission(10, new CommandAdmissionOptions());
        admission.Snapshot().AverageHoldMilliseconds.Should().Be(250);

        using (await admission.EnterAsync(CancellationToken.None))
        {
            await Task.Delay(600);
        }

        // A moving average over sixteen commands: one command of 600 ms moves it by about 22 ms.
        admission.Snapshot().AverageHoldMilliseconds.Should().BeGreaterThan(250).And.BeLessThan(300);
    }

    [Fact]
    public void Constructor_WhenThePoolIsSmall_StillAdmitsOneCommand()
    {
        new CommandAdmission(1, new CommandAdmissionOptions()).Snapshot().InFlightLimit.Should().Be(1);
        new CommandAdmission(2, new CommandAdmissionOptions { ReservedConnections = 9 }).Snapshot().InFlightLimit.Should().Be(1);
        new CommandAdmission(10, new CommandAdmissionOptions { MaxInFlightCommands = 40 }).Snapshot().InFlightLimit.Should().Be(40);
    }

    [Fact]
    public async Task IsSaturated_IsTrueOnlyWhenNoTurnIsFreeAndOneMoreCommandWouldNotStartInTime()
    {
        // Given a single turn and no time to wait
        var admission = new CommandAdmission(3, new CommandAdmissionOptions { QueueWaitSeconds = 0 });
        admission.IsSaturated.Should().BeFalse();
        using var slot = await admission.EnterAsync(CancellationToken.None);

        // When the only turn is taken
        admission.IsSaturated.Should().BeTrue();
        admission.Shed().RetryAfter.Should().Be(TimeSpan.FromSeconds(1));
        admission.Snapshot().Shed.Should().Be(1);

        // Then it ends with the turn
        slot.Dispose();
        admission.IsSaturated.Should().BeFalse();
    }

    [Fact]
    public async Task IsSaturated_WhileEveryTurnIsTaken_ButACommandWouldStillStartInTime_IsFalse()
    {
        // Given ten seconds to wait, eight turns taken and a command assumed to take 250 ms:
        // a request is shed only once 320 commands are already waiting.
        var admission = new CommandAdmission(10, new CommandAdmissionOptions { QueueWaitSeconds = 10 });
        var slots = new List<IDisposable>();
        for (var index = 0; index < 8; index++)
        {
            slots.Add(await admission.EnterAsync(CancellationToken.None));
        }
        var waiters = Enumerable.Range(0, 319)
            .Select(_ => admission.EnterAsync(CancellationToken.None))
            .ToList();

        // When every turn is taken and 319 commands are waiting
        admission.Snapshot().Available.Should().Be(0);
        admission.Snapshot().Waiting.Should().Be(319);

        // Then the 320th is still expected to start within its delay: it waits too
        admission.IsSaturated.Should().BeFalse();
        waiters.Add(admission.EnterAsync(CancellationToken.None));
        admission.Snapshot().Waiting.Should().Be(320);

        // But the next one would wait 10.03 s: it is answered at once instead.
        admission.IsSaturated.Should().BeTrue();
        var clock = System.Diagnostics.Stopwatch.StartNew();
        var oneTooMany = () => admission.EnterAsync(CancellationToken.None);
        (await oneTooMany.Should().ThrowAsync<ServerBusyException>()).Which.RetryAfter.Should().Be(TimeSpan.FromSeconds(11));
        clock.Elapsed.Should().BeLessThan(TimeSpan.FromSeconds(1));
        admission.Snapshot().Shed.Should().Be(1);

        // Cleanup: the waiting commands take the slots in turn and give them back at once.
        foreach (var slot in slots)
        {
            slot.Dispose();
        }

        await Task.WhenAll(waiters.Select(async waiter =>
        {
            using var turn = await waiter;
        }));
    }

    [Fact]
    public async Task WaitForTurnAsync_ForACommandOfTheServerItself_WaitsForATurnInsteadOfAnsweringBusy()
    {
        // Given the only turn is taken and nothing may wait
        var admission = new CommandAdmission(3, new CommandAdmissionOptions { QueueWaitSeconds = 0 });
        var taken = await admission.EnterAsync(CancellationToken.None);

        // When a command of the server itself asks for its turn
        var waiting = admission.WaitForTurnAsync(CancellationToken.None);
        await Task.Delay(100);

        // Then it is still waiting, nothing was shed, and it runs when the turn is free
        waiting.IsCompleted.Should().BeFalse();
        admission.Snapshot().Shed.Should().Be(0);
        taken.Dispose();
        using var turn = await waiting;
    }

    [Fact]
    public void Observers_RecordWhatTheLastCommandsTook()
    {
        var admission = new CommandAdmission(10, new CommandAdmissionOptions());
        admission.Snapshot().AveragePreparationMilliseconds.Should().Be(0);
        admission.Snapshot().AverageConnectionWaitMilliseconds.Should().Be(0);

        admission.ObservePreparation(TimeSpan.FromMilliseconds(320));
        admission.ObserveConnectionWait(TimeSpan.FromMilliseconds(64));

        admission.Snapshot().AveragePreparationMilliseconds.Should().Be(20);
        admission.Snapshot().AverageConnectionWaitMilliseconds.Should().Be(4);
    }
}
