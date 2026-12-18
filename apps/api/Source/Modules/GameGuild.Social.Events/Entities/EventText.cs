namespace GameGuild.Social.Events;

/// <summary>Text normalization shared by the event entities: trimmed, never empty where required.</summary>
internal static class EventText
{
    public static string Require(string? value, int maxLength, string paramName)
    {
        var normalized = value?.Trim() ?? string.Empty;
        if (normalized.Length == 0)
        {
            throw new ArgumentException("A value is required.", paramName);
        }

        if (normalized.Length > maxLength)
        {
            throw new ArgumentException($"The value must be at most {maxLength} characters.", paramName);
        }

        return normalized;
    }

    public static string? Optional(string? value, int maxLength, string paramName)
    {
        var normalized = value?.Trim();
        if (string.IsNullOrEmpty(normalized))
        {
            return null;
        }

        if (normalized.Length > maxLength)
        {
            throw new ArgumentException($"The value must be at most {maxLength} characters.", paramName);
        }

        return normalized;
    }
}
