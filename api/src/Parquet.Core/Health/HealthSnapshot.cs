using System.Text.Json.Serialization;

namespace Parquet.Core.Health;

[JsonConverter(typeof(JsonStringEnumConverter<HealthStatus>))]
public enum HealthStatus
{
    Healthy,
    Degraded,
    Unhealthy,
}

[JsonConverter(typeof(JsonStringEnumConverter<DatabaseStatus>))]
public enum DatabaseStatus
{
    Healthy,
    Unhealthy,
}

/// <summary>Result of the health check. Serializes to the <c>Health</c> schema of the OpenAPI contract.</summary>
public sealed record HealthSnapshot(HealthStatus Status, DatabaseStatus Database)
{
    /// <summary>The database is the only dependency for now: if it is down, the service is Unhealthy.</summary>
    public static HealthSnapshot FromDatabase(bool databaseIsHealthy) =>
        databaseIsHealthy
            ? new HealthSnapshot(HealthStatus.Healthy, DatabaseStatus.Healthy)
            : new HealthSnapshot(HealthStatus.Unhealthy, DatabaseStatus.Unhealthy);

    [JsonIgnore]
    public bool IsHealthy => Status == HealthStatus.Healthy;
}
