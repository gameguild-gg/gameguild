using System.Text.Json;
using System.Text.Json.Nodes;
using GameGuild.Notifications;

namespace GameGuild.Commerce.Subscriptions;

internal static class SubscriptionNotificationResendMetadata
{
    internal sealed record Trace(Guid NotificationId, Guid RequestedByUserId, DateTime RequestedAtUtc);

    internal static string Create(Notification source, Guid requestedBy, DateTime requestedAt)
    {
        var metadata = Read(source);
        // The selected source, authenticated actor and server clock replace any former resend provenance.
        metadata["resend"] = JsonSerializer.SerializeToNode(new
        {
            notificationId = source.Id, requestedByUserId = requestedBy, requestedAtUtc = requestedAt
        });
        return metadata.ToJsonString();
    }

    internal static Trace? ReadTrace(Notification notification)
    {
        try
        {
            var metadata = Read(notification);
            if (metadata["resend"] is not JsonObject trace)
            {
                return null;
            }
            using var document = JsonDocument.Parse(trace.ToJsonString());
            var value = document.RootElement;
            if (!value.TryGetProperty("notificationId", out var source) || source.ValueKind != JsonValueKind.String ||
                !source.TryGetGuid(out var id) || id == Guid.Empty ||
                !value.TryGetProperty("requestedByUserId", out var actor) || actor.ValueKind != JsonValueKind.String ||
                !actor.TryGetGuid(out var user) || user == Guid.Empty ||
                !value.TryGetProperty("requestedAtUtc", out var at) || at.ValueKind != JsonValueKind.String ||
                !at.TryGetDateTime(out var timestamp) || timestamp.Kind != DateTimeKind.Utc)
            {
                return null;
            }
            return new(id, user, timestamp);
        }
        catch (JsonException)
        {
            // Existing history stays readable; unavailable provenance is never reconstructed or exposed as verified.
            return null;
        }
    }

    private static JsonObject Read(Notification notification)
    {
        var metadata = notification.Metadata;
        if (string.IsNullOrWhiteSpace(metadata))
        {
            return new();
        }
        // Protected payloads without their configured reader fail parsing rather than being copied to a new row.
        return JsonNode.Parse(metadata) as JsonObject
            ?? throw new JsonException("Subscription notification metadata must be an object.");
    }
}
