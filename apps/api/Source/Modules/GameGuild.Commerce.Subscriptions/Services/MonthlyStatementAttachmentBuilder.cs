namespace GameGuild.Commerce.Subscriptions;

public sealed record MonthlyStatementEmailAttachment(string FileName, string ContentType, byte[] Content);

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
