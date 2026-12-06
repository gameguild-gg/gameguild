using System.Collections.Concurrent;
using System.Diagnostics;
using Microsoft.Extensions.Logging;

namespace GameGuild.API.IntegrationTests.Infrastructure;

internal sealed class ConsumerFailureDiagnostics : ILoggerProvider
{
    private readonly ConcurrentQueue<string> _failures = new();

    public string Summary => string.Join(Environment.NewLine, _failures.Take(3));

    public ILogger CreateLogger(string categoryName) => new FailureLogger(this,
        categoryName.Contains(".API.Eventing.", StringComparison.Ordinal));

    public void Dispose() { }

    private sealed class FailureLogger(ConsumerFailureDiagnostics owner, bool observe) : ILogger
    {
        public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;
        public bool IsEnabled(LogLevel logLevel) => observe && logLevel >= LogLevel.Warning;

        public void Log<TState>(LogLevel logLevel, EventId eventId, TState state, Exception? exception,
            Func<TState, Exception?, string> formatter)
        {
            if (!IsEnabled(logLevel) || exception is null || owner._failures.Count >= 8) return;
            for (var failure = exception; failure is not null; failure = failure.InnerException)
            {
                // Capture types and managed frames only. Messages, formatted state and event
                // payloads can contain private data and must never enter assertion output.
                owner._failures.Enqueue(failure.GetType().FullName + Environment.NewLine + new StackTrace(failure, false));
            }
        }
    }
}
