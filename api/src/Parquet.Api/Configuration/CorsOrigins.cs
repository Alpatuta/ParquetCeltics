namespace Parquet.Api.Configuration;

public static class CorsOrigins
{
    public static readonly string[] Default = ["http://localhost:5173"];

    /// <summary>
    /// Returns the configured origins (default when the setting is absent). Blank entries are dropped;
    /// every origin must be an absolute http(s) URL without path. Fails at startup otherwise.
    /// </summary>
    public static string[] Parse(string[]? configured)
    {
        if (configured is null)
        {
            return Default;
        }

        var origins = configured
            .Where(o => !string.IsNullOrWhiteSpace(o))
            .Select(o => o.Trim().TrimEnd('/'))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToArray();

        if (origins.Length == 0)
        {
            throw new InvalidOperationException(
                "Cors:AllowedOrigins is configured but has no valid origins. Provide at least one, e.g. http://localhost:5173.");
        }

        foreach (var origin in origins)
        {
            var valid = Uri.TryCreate(origin, UriKind.Absolute, out var uri)
                && uri.Scheme is "http" or "https"
                && uri.AbsolutePath == "/"
                && string.IsNullOrEmpty(uri.Query)
                && string.IsNullOrEmpty(uri.Fragment);
            if (!valid)
            {
                throw new InvalidOperationException(
                    $"Invalid origin '{origin}' in Cors:AllowedOrigins: use an absolute http(s) URL without path, e.g. http://localhost:5173.");
            }
        }

        return origins;
    }
}
