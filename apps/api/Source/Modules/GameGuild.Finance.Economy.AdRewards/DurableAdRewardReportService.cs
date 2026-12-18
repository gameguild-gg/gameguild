using System.Data;
using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using GameGuild.Finance.Economy.AdRewards.Persistence;
using GameGuild.Finance.Economy.Persistence;
using Microsoft.EntityFrameworkCore;

namespace GameGuild.Finance.Economy.AdRewards;

public sealed class DurableAdRewardReportService : IDurableAdRewardReportService
{
    private readonly DbContext _db;
    private readonly IAdRewardProviderAdapterResolver _providerAdapters;

    public DurableAdRewardReportService(
        IApplicationDbContext context,
        IAdRewardProviderAdapterResolver providerAdapters)
    {
        ArgumentNullException.ThrowIfNull(context);
        ArgumentNullException.ThrowIfNull(providerAdapters);
        _db = context as DbContext
            ?? throw new InvalidOperationException(
                "Durable ad provider reports require the application's relational DbContext.");
        _providerAdapters = providerAdapters;
    }

    public async ValueTask<DurableAdProviderReportImportResult> ImportAsync(
        ImportDurableAdProviderReportRequest request,
        CancellationToken cancellationToken = default)
    {
        Validate(request);
        var report = request.Report;
        if (!await _providerAdapters.Resolve(report.Network).VerifyReportAsync(report, cancellationToken))
        {
            throw new AdProviderReportVerificationException(
            "Provider report signature or timing is invalid.");
        }

        var payloadHash = Hash(Canonicalize(report));

        return await PostgreSqlTransactionExecutor.ExecuteAsync(
            _db, IsolationLevel.Serializable, async _ =>
        {
        var existing = await _db.Set<AdProviderReportRow>()
            .AsNoTracking()
            .SingleOrDefaultAsync(
                row => row.TenantId == request.TenantId &&
                       row.Network == report.Network &&
                       row.ReportId == report.ReportId &&
                       row.Version == report.Version,
                cancellationToken);
        if (existing is not null)
        {
            if (!string.Equals(existing.PayloadHash, payloadHash, StringComparison.Ordinal))
                {
                    throw new AdProviderReportConflictException(
                    "Provider report version has conflicting content.");
                }

                return await MapResultAsync(existing, true, cancellationToken);
        }

        var previous = await _db.Set<AdProviderReportRow>()
            .AsNoTracking()
            .Where(row => row.TenantId == request.TenantId &&
                          row.Network == report.Network &&
                          row.ReportId == report.ReportId)
            .OrderByDescending(row => row.Version)
            .FirstOrDefaultAsync(cancellationToken);
        var expectedVersion = previous is null ? 1 : previous.Version + 1;
        if (report.Version != expectedVersion)
            {
                throw new AdProviderReportConflictException(
                "Provider report versions must be contiguous and forward-only.");
            }

            var sessionIds = report.VerifiedSessionIds.Distinct().ToArray();
        var sessions = await _db.Set<AdRewardSessionRow>()
            .Where(row => row.TenantId == request.TenantId &&
                          row.Network == report.Network &&
                          sessionIds.Contains(row.Id))
            .ToArrayAsync(cancellationToken);
        if (sessions.Length != sessionIds.Length)
            {
                throw new AdProviderReportVerificationException(
                "Provider report references sessions outside its tenant or network.");
            }

            var attributions = await _db.Set<AdRewardAttributionRow>()
                .AsNoTracking()
                .Where(item => item.TenantId == request.TenantId &&
                               item.Network == report.Network &&
                               item.ProviderBatchId == report.BatchId &&
                               sessionIds.Contains(item.SessionId))
                .ToArrayAsync(cancellationToken);
        var estimated = Sum(attributions.Select(item => item.EstimatedRevenueUsdNanos));
        var historicalReward = Sum(attributions.Select(item => item.RewardSoftUnits));
        var previousActual = previous?.ActualRevenueUsdNanos ?? 0;
        var reconciliation = new AdRewardReconciliation(
            report.Network,
            report.ReportId,
            report.Version,
            report.BatchId,
            estimated,
            previousActual,
            report.ActualRevenueUsdNanos,
            checked(report.ActualRevenueUsdNanos - previousActual),
            checked(report.ActualRevenueUsdNanos - estimated),
            historicalReward,
            request.ReceivedAt);

            var reportId = Guid.NewGuid();
        // #1092 Tier 3: the reconciliation is written into the report. It was always one
        // per report, in this same transaction, so it has no table of its own.
        var row = new AdProviderReportRow
        {
            Id = reportId,
            TenantId = request.TenantId,
            Network = report.Network,
            ReportId = report.ReportId,
            Version = report.Version,
            BatchId = report.BatchId,
            PeriodStart = report.PeriodStart,
            PeriodEnd = report.PeriodEnd,
            ActualRevenueUsdNanos = report.ActualRevenueUsdNanos,
            VerifiedSessionIds = JsonSerializer.Serialize(sessionIds.Order()),
            EvidenceHash = report.EvidenceHash,
            ImportedAt = report.ImportedAt,
            Signature = report.Signature,
            PayloadHash = payloadHash,
            SignatureVerified = true,
            ReceivedAt = request.ReceivedAt,
            ProcessedAt = request.ReceivedAt,
            EstimatedRevenueUsdNanos = reconciliation.EstimatedRevenueUsdNanos,
            PreviousActualRevenueUsdNanos = reconciliation.PreviousActualRevenueUsdNanos,
            ActualDeltaUsdNanos = reconciliation.ActualDeltaUsdNanos,
            VarianceUsdNanos = reconciliation.VarianceUsdNanos,
            HistoricalRewardSoftUnits = reconciliation.HistoricalRewardSoftUnits,
            ReconciledAt = reconciliation.ReconciledAt
        };
        _db.Set<AdProviderReportRow>().Add(row);

        var pendingIds = sessions
            .Where(session => session.State == DurableAdRewardSessionState.Deferred)
            .Select(session => session.Id)
            .ToArray();
        // #1092 Tier 3: the pending claim is the deferred completion itself — a completion
        // is a claim when it carries CompletionRequestHash, the test the deferred
        // confirmation and the console make, and pending while no report confirmed it.
        // The report no longer records a batch claim per session either: each claim was
        // exactly the report's own batch, its own instant and a session of its verified list.
        var pendingClaims = pendingIds.Length == 0
            ? []
            : await _db.Set<AdRewardCompletionRow>()
                .Where(claim => pendingIds.Contains(claim.SessionId) &&
                                claim.CompletionRequestHash != null && claim.ProviderReportId == null)
                .ToArrayAsync(cancellationToken);
        foreach (var pending in pendingClaims)
        {
            pending.ProviderReportId = reportId;
            pending.ConfirmedAt = request.ReceivedAt;
            var session = sessions.Single(item => item.Id == pending.SessionId);
            session.State = DurableAdRewardSessionState.Verified;
            session.UpdatedAt = request.ReceivedAt;
            session.Version++;
            _db.Set<EconomyEventRow>().Add(new EconomyEventRow
            {
                Id = Guid.NewGuid(),
                StreamKind = EconomyEventStreamKind.AdRewardSessionEvent,
                SessionId = session.Id,
                Sequence = 3,
                Kind = (int)DurableAdRewardSessionState.Verified,
                EvidenceHash = report.EvidenceHash,
                OccurredAt = request.ReceivedAt
            });
        }

        await _db.SaveChangesAsync(cancellationToken);
        return new DurableAdProviderReportImportResult(
            reportId,
            false,
            reconciliation,
            Array.AsReadOnly(pendingClaims.Select(item => item.SessionId).ToArray()));
        }, cancellationToken);
    }

    private async ValueTask<DurableAdProviderReportImportResult> MapResultAsync(
        AdProviderReportRow row,
        bool duplicate,
        CancellationToken cancellationToken)
    {
        // #1092 Tier 3: the reconciliation is read off the report it belongs to.
        var verifiedPending = await _db.Set<AdRewardCompletionRow>()
            .AsNoTracking()
            .Where(item => item.ProviderReportId == row.Id)
            .Select(item => item.SessionId)
            .ToArrayAsync(cancellationToken);
        return new DurableAdProviderReportImportResult(
            row.Id,
            duplicate,
            ToReconciliation(row),
            Array.AsReadOnly(verifiedPending));
    }

    private static AdRewardReconciliation ToReconciliation(AdProviderReportRow row) =>
        row.ReconciledAt is { } reconciledAt
            ? new AdRewardReconciliation(
                row.Network,
                row.ReportId,
                row.Version,
                row.BatchId,
                row.EstimatedRevenueUsdNanos!.Value,
                row.PreviousActualRevenueUsdNanos!.Value,
                row.ActualRevenueUsdNanos,
                row.ActualDeltaUsdNanos!.Value,
                row.VarianceUsdNanos!.Value,
                row.HistoricalRewardSoftUnits!.Value,
                reconciledAt)
            : throw new InvalidOperationException("Provider report has no reconciliation.");

    private static void Validate(ImportDurableAdProviderReportRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        ArgumentNullException.ThrowIfNull(request.Report);
        if (request.TenantId == Guid.Empty)
        {
            throw new ArgumentException("Tenant ID is required.", nameof(request));
        }

        var report = request.Report;
        ArgumentException.ThrowIfNullOrWhiteSpace(report.Network);
        ArgumentException.ThrowIfNullOrWhiteSpace(report.ReportId);
        ArgumentException.ThrowIfNullOrWhiteSpace(report.BatchId);
        ArgumentException.ThrowIfNullOrWhiteSpace(report.EvidenceHash);
        ArgumentException.ThrowIfNullOrWhiteSpace(report.Signature);
        if (report.Version <= 0 || report.PeriodEnd <= report.PeriodStart ||
            report.ImportedAt < report.PeriodEnd || report.ImportedAt > request.ReceivedAt ||
            report.ActualRevenueUsdNanos < 0 || report.VerifiedSessionIds.Count == 0 ||
            report.VerifiedSessionIds.Any(id => id == Guid.Empty) ||
            report.VerifiedSessionIds.Distinct().Count() != report.VerifiedSessionIds.Count)
        {
            throw new AdProviderReportVerificationException("Provider report payload is invalid.");
        }
    }

    private static string Canonicalize(AdProviderReport report) => string.Join('|',
        report.Network,
        report.ReportId,
        report.Version.ToString(CultureInfo.InvariantCulture),
        report.BatchId,
        report.PeriodStart.ToUniversalTime().ToString("O", CultureInfo.InvariantCulture),
        report.PeriodEnd.ToUniversalTime().ToString("O", CultureInfo.InvariantCulture),
        report.ActualRevenueUsdNanos.ToString(CultureInfo.InvariantCulture),
        string.Join(',', report.VerifiedSessionIds.Order().Select(id => id.ToString("N"))),
        report.EvidenceHash,
        report.ImportedAt.ToUniversalTime().ToString("O", CultureInfo.InvariantCulture),
        report.Signature);

    private static string Hash(string value) => Convert.ToHexStringLower(
        SHA256.HashData(Encoding.UTF8.GetBytes(value)));

    private static long Sum(IEnumerable<long> values) =>
        values.Aggregate(0L, static (sum, value) => checked(sum + value));
}
