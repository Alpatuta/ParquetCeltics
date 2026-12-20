using System.Text.Json.Serialization;

namespace Parquet.Core.Health;

/// <summary>Result of the health check. Values match the <c>Health</c> schema in the OpenAPI contract.</summary>
public sealed record HealthSnapshot(string Status, string Database)
{
    public const string Healthy = "Healthy";
    public const string Unhealthy = "Unhealthy";

    /// <summary>The database is the only dependency for now: if it is down, the service is Unhealthy.</summary>
    public static HealthSnapshot FromDatabase(bool databaseIsHealthy) =>
        databaseIsHealthy
            ? new HealthSnapshot(Healthy, Healthy)
            : new HealthSnapshot(Unhealthy, Unhealthy);

    [JsonIgnore]
    public bool IsHealthy => Status == Healthy;
}
