namespace Parquet.Core.Health;

public sealed class HealthService(IDatabaseProbe databaseProbe)
{
    public async Task<HealthSnapshot> CheckAsync(CancellationToken cancellationToken)
    {
        var databaseIsHealthy = await databaseProbe.IsHealthyAsync(cancellationToken);
        return HealthSnapshot.FromDatabase(databaseIsHealthy);
    }
}
