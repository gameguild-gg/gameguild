using Microsoft.Extensions.Configuration;
using Npgsql;

namespace GameGuild.API.Database;

public static class PostgresConnectionString
{
    // Per-process ceiling of every pool the API opens, unless the environment
    // or the connection string names one. Every write inserts into the shared
    // outbox, so a blocked table holds each connection it touches: with a
    // large pool that parks the whole process on the database.
    public const int DefaultMaxPoolSize = 10;

    public static string? Resolve(IConfiguration configuration, string connectionName = "DefaultConnection")
    {
        ArgumentNullException.ThrowIfNull(configuration);

        var postgresPartsConnectionString = BuildFromPostgresParts(configuration);
        if (!string.IsNullOrWhiteSpace(postgresPartsConnectionString))
        {
            return postgresPartsConnectionString;
        }

        var configuredConnectionString = configuration.GetConnectionString(connectionName)
            ?? configuration[$"ConnectionStrings:{connectionName}"];

        return Normalize(configuredConnectionString);
    }

    public static string? Normalize(string? connectionString)
    {
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            return connectionString;
        }

        if (!Uri.TryCreate(connectionString, UriKind.Absolute, out var uri))
        {
            return NormalizeKeywordConnectionString(connectionString);
        }

        if (!IsPostgresUri(uri))
        {
            return connectionString;
        }

        var builder = new NpgsqlConnectionStringBuilder
        {
            Host = uri.Host,
            Port = uri.IsDefaultPort ? 5432 : uri.Port,
            Database = Uri.UnescapeDataString(uri.AbsolutePath.TrimStart('/')),
            GssEncryptionMode = GssEncryptionMode.Disable
        };

        if (!string.IsNullOrWhiteSpace(uri.UserInfo))
        {
            var userInfoParts = uri.UserInfo.Split(':', 2);
            builder.Username = Uri.UnescapeDataString(userInfoParts[0]);

            if (userInfoParts.Length == 2)
            {
                builder.Password = Uri.UnescapeDataString(userInfoParts[1]);
            }
        }

        if (!ApplyQueryParameters(uri, builder))
        {
            builder.MaxPoolSize = CeilingFor(builder.MinPoolSize);
        }

        return builder.ConnectionString;
    }

    private static string NormalizeKeywordConnectionString(string connectionString)
    {
        try
        {
            var builder = new NpgsqlConnectionStringBuilder(connectionString)
            {
                GssEncryptionMode = GssEncryptionMode.Disable
            };

            // Npgsql stores every accepted spelling of the keyword under this one name, and
            // Keys holds only what the connection string named. ContainsKey is also true for
            // a value that nobody set.
            if (!builder.Keys.Cast<string>().Any(NamesMaxPoolSize))
            {
                builder.MaxPoolSize = CeilingFor(builder.MinPoolSize);
            }

            return builder.ConnectionString;
        }
        catch (ArgumentException)
        {
            return connectionString;
        }
    }

    private static bool NamesMaxPoolSize(string keyword) =>
        string.Equals(keyword, "Maximum Pool Size", StringComparison.OrdinalIgnoreCase);

    // Npgsql rejects a minimum above the maximum, so an explicit minimum wins over the ceiling.
    private static int CeilingFor(int minPoolSize) => Math.Max(DefaultMaxPoolSize, minPoolSize);

    private static string? BuildFromPostgresParts(IConfiguration configuration)
    {
        var host = configuration["POSTGRES_HOST"];
        var database = configuration["POSTGRES_DB"];
        var username = configuration["POSTGRES_USER"];
        var password = configuration["POSTGRES_PASSWORD"];

        if (string.IsNullOrWhiteSpace(host) ||
            string.IsNullOrWhiteSpace(database) ||
            string.IsNullOrWhiteSpace(username) ||
            string.IsNullOrWhiteSpace(password))
        {
            return null;
        }

        var minPoolSize = TryParseInt(configuration["POSTGRES_MIN_POOL_SIZE"]) ?? 5;
        var builder = new NpgsqlConnectionStringBuilder
        {
            Host = host.Trim(),
            Port = TryParsePort(configuration["POSTGRES_PORT"]) ?? 5432,
            Database = database.Trim(),
            Username = username.Trim(),
            Password = password,
            GssEncryptionMode = GssEncryptionMode.Disable,
            IncludeErrorDetail = bool.TryParse(configuration["POSTGRES_INCLUDE_ERROR_DETAIL"], out var includeErrorDetail) && includeErrorDetail,
            MaxPoolSize = TryParseInt(configuration["POSTGRES_MAX_POOL_SIZE"]) ?? CeilingFor(minPoolSize),
            MinPoolSize = minPoolSize,
            ConnectionIdleLifetime = TryParseInt(configuration["POSTGRES_CONNECTION_IDLE_LIFETIME"]) ?? 300
        };

        var sslMode = configuration["POSTGRES_SSLMODE"];
        if (!string.IsNullOrWhiteSpace(sslMode) &&
            Enum.TryParse<SslMode>(sslMode.Replace("-", string.Empty, StringComparison.Ordinal), true, out var parsedSslMode))
        {
            builder.SslMode = parsedSslMode;
        }

        return builder.ConnectionString;
    }

    private static int? TryParsePort(string? value)
    {
        return int.TryParse(value, out var port) && port > 0 ? port : null;
    }

    private static int? TryParseInt(string? value)
    {
        return int.TryParse(value, out var parsed) && parsed >= 0 ? parsed : null;
    }

    private static bool IsPostgresUri(Uri uri)
    {
        return string.Equals(uri.Scheme, "postgres", StringComparison.OrdinalIgnoreCase) ||
            string.Equals(uri.Scheme, "postgresql", StringComparison.OrdinalIgnoreCase);
    }

    // Returns whether the query names a pool size.
    private static bool ApplyQueryParameters(Uri uri, NpgsqlConnectionStringBuilder builder)
    {
        if (string.IsNullOrWhiteSpace(uri.Query))
        {
            return false;
        }

        var hasMaxPoolSize = false;
        foreach (var parameter in uri.Query.TrimStart('?').Split('&', StringSplitOptions.RemoveEmptyEntries))
        {
            var parts = parameter.Split('=', 2);
            if (parts.Length != 2)
            {
                continue;
            }

            var key = Uri.UnescapeDataString(parts[0]).Replace("_", string.Empty, StringComparison.Ordinal).ToLowerInvariant();
            var value = Uri.UnescapeDataString(parts[1]);

            if (key == "sslmode" && Enum.TryParse<SslMode>(value.Replace("-", string.Empty, StringComparison.Ordinal), true, out var sslMode))
            {
                builder.SslMode = sslMode;
            }
            // A pool size below 1 is left out: Npgsql rejects it, and leaving it out applies
            // the ceiling instead of failing the application at startup.
            else if ((key == "maxpoolsize" || key == "maximumpoolsize") && int.TryParse(value, out var maxPoolSize) && maxPoolSize > 0)
            {
                builder.MaxPoolSize = maxPoolSize;
                hasMaxPoolSize = true;
            }
        }

        return hasMaxPoolSize;
    }
}
