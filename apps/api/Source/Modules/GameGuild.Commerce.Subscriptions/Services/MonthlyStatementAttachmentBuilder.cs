namespace GameGuild.Commerce.Subscriptions;

public interface IMonthlyStatementAttachmentBuilder
{
    Task<MonthlyStatementArtifacts> BuildAsync(
        Guid tenantId,
        DateOnly fromDate,
        DateOnly toDate,
        CancellationToken cancellationToken = default);
}

public sealed record MonthlyStatementArtifacts(
    MonthlyStatementReport Report,
    IReadOnlyList<MonthlyStatementEmailAttachment> Attachments);

public sealed record MonthlyStatementReport(
    Guid TenantId,
    DateTime GeneratedAtUtc,
    DateOnly FromDate,
    DateOnly ToDate,
    int LedgerCount,
    int RootLedgerCount,
    int EntryCount,
    decimal TotalDebit,
    decimal TotalCredit,
    decimal NetCashFlow,
    decimal ClosingBalance,
    IReadOnlyList<StatementCategorySummary> Categories,
    IReadOnlyList<StatementPeriodSummary> Periods,
    IReadOnlyList<StatementTransactionSummary> Transactions);

public sealed record StatementCategorySummary(
    string Category,
    decimal TotalDebit,
    decimal TotalCredit,
    decimal NetAmount,
    int EntryCount,
    decimal PercentageOfTotal);

public sealed record StatementPeriodSummary(
    string PeriodStart,
    string PeriodEnd,
    string PeriodLabel,
    decimal TotalDebit,
    decimal TotalCredit,
    decimal NetChange,
    decimal RunningBalance,
    int EntryCount);

public sealed record StatementTransactionSummary(
    Guid Id,
    string TransactionDate,
    string LedgerCode,
    string Type,
    string Category,
    string Description,
    decimal Amount,
    string Status,
    string? CounterpartyName,
    DateTime CreatedAtUtc);

public sealed class MonthlyStatementAttachmentBuilder(
    IMonthlyStatementDataProvider dataProvider) : IMonthlyStatementAttachmentBuilder
{
    public async Task<MonthlyStatementArtifacts> BuildAsync(
        Guid tenantId,
        DateOnly fromDate,
        DateOnly toDate,
        CancellationToken cancellationToken = default)
    {
        var context = await dataProvider.BuildAsync(tenantId, fromDate, toDate, cancellationToken)
            .ConfigureAwait(false);

        return MonthlyStatementArtifactComposer.Compose(context);
    }
}

public sealed class MonthlyStatementDataProvider : IMonthlyStatementDataProvider
{
    public Task<MonthlyStatementBuildContext> BuildAsync(
        Guid tenantId,
        DateOnly fromDate,
        DateOnly toDate,
        CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();

        var source = new MonthlyStatementSourceData(
            tenantId,
            SystemClock.UtcNow,
            fromDate,
            toDate,
            LedgerCount: 0,
            RootLedgerCount: 0,
            EntryCount: 0,
            TotalDebit: 0m,
            TotalCredit: 0m,
            NetCashFlow: 0m,
            ClosingBalance: 0m,
            Categories: [],
            Periods:
            [
                new StatementPeriodSummary(
                    fromDate.ToString("yyyy-MM-dd"),
                    toDate.ToString("yyyy-MM-dd"),
                    $"{fromDate:MMM yyyy}",
                    0m,
                    0m,
                    0m,
                    0m,
                    0)
            ],
            Transactions: []);

        var options = new MonthlyStatementDocumentOptions(
            $"monthly-statement-{tenantId:N}-{fromDate:yyyyMM}",
            "Monthly billing statement",
            MonthlyStatementDocumentProfile.Detailed);

        return Task.FromResult(new MonthlyStatementBuildContext(source, options));
    }
}
