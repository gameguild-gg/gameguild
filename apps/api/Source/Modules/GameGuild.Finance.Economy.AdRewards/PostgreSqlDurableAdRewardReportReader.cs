using GameGuild.Finance.Economy.AdRewards.Persistence;
using Microsoft.EntityFrameworkCore;

namespace GameGuild.Finance.Economy.AdRewards;

public sealed record DurableAdRewardReconciliationStatus(
    long EstimatedRevenueUsdNanos,
    long PreviousActualRevenueUsdNanos,
    long ActualRevenueUsdNanos,
    long ActualDeltaUsdNanos,
    long VarianceUsdNanos,
    long HistoricalRewardSoftUnits,
    DateTimeOffset ReconciledAt);

public sealed record DurableAdProviderReportStatus(
    Guid ProviderReportId,
    string Network,
    string ReportId,
    int Version,
    string BatchId,
    DateTimeOffset PeriodStart,
    DateTimeOffset PeriodEnd,
    long ActualRevenueUsdNanos,
    string EvidenceHash,
    string PayloadHash,
    bool SignatureVerified,
    DateTimeOffset ReceivedAt,
    DateTimeOffset? ProcessedAt,
    string? ProcessingError,
    DurableAdRewardReconciliationStatus? Reconciliation);

public interface IDurableAdRewardReportReader
{
    ValueTask<IReadOnlyList<DurableAdProviderReportStatus>> ListAsync(
        Guid tenantId,
        string? network,
        int limit,
        CancellationToken cancellationToken = default);
}

public sealed class PostgreSqlDurableAdRewardReportReader : IDurableAdRewardReportReader
{
    private readonly DbContext _db;

    public PostgreSqlDurableAdRewardReportReader(IApplicationDbContext context)
    {
        ArgumentNullException.ThrowIfNull(context);
        _db = context as DbContext
            ?? throw new InvalidOperationException(
                "Durable ad provider report reads require the application's relational DbContext.");
    }

    public async ValueTask<IReadOnlyList<DurableAdProviderReportStatus>> ListAsync(
        Guid tenantId,
        string? network,
        int limit,
        CancellationToken cancellationToken = default)
    {
        if (tenantId == Guid.Empty)
        {
            throw new ArgumentException("Tenant ID is required.", nameof(tenantId));
        }

        if (network is not null && string.IsNullOrWhiteSpace(network))
        {
            throw new ArgumentException("Network cannot be blank.", nameof(network));
        }

        if (limit is <= 0 or > 500)
        {
            throw new ArgumentOutOfRangeException(nameof(limit));
        }

        var query = _db.Set<AdProviderReportRow>().AsNoTracking()
            .Where(row => row.TenantId == tenantId);
        if (network is not null)
        {
            var normalizedNetwork = network.Trim();
            query = query.Where(row => row.Network == normalizedNetwork);
        }
        var reports = await query
            .OrderByDescending(row => row.ReceivedAt)
            .ThenByDescending(row => row.Version)
            .Take(limit)
            .ToArrayAsync(cancellationToken);

        // #1092 Tier 3: the reconciliation is part of the report row. Its columns are
        // all null or all set (a check constraint), so the instant tells whether the
        // report has one and the others can be read with it.
        return Array.AsReadOnly(reports.Select(row =>
            new DurableAdProviderReportStatus(
                row.Id, row.Network, row.ReportId, row.Version, row.BatchId,
                row.PeriodStart, row.PeriodEnd, row.ActualRevenueUsdNanos,
                row.EvidenceHash, row.PayloadHash, row.SignatureVerified,
                row.ReceivedAt, row.ProcessedAt, row.ProcessingError,
                row.ReconciledAt is { } reconciledAt ? new DurableAdRewardReconciliationStatus(
                    row.EstimatedRevenueUsdNanos!.Value,
                    row.PreviousActualRevenueUsdNanos!.Value,
                    row.ActualRevenueUsdNanos,
                    row.ActualDeltaUsdNanos!.Value,
                    row.VarianceUsdNanos!.Value,
                    row.HistoricalRewardSoftUnits!.Value,
                    reconciledAt) : null)).ToArray());
    }
}
