using System.Text.Json;
using Parquet.Core.Health;
using Shouldly;

namespace Parquet.UnitTests;

public class HealthSnapshotTests
{
    [Fact]
    public void FromDatabase_DatabaseHealthy_ReturnsHealthyStatusAndDatabase()
    {
        var snapshot = HealthSnapshot.FromDatabase(databaseIsHealthy: true);

        snapshot.Status.ShouldBe(HealthStatus.Healthy);
        snapshot.Database.ShouldBe(DatabaseStatus.Healthy);
        snapshot.IsHealthy.ShouldBeTrue();
    }

    [Fact]
    public void FromDatabase_DatabaseDown_ReturnsUnhealthyStatusAndDatabase()
    {
        var snapshot = HealthSnapshot.FromDatabase(databaseIsHealthy: false);

        snapshot.Status.ShouldBe(HealthStatus.Unhealthy);
        snapshot.Database.ShouldBe(DatabaseStatus.Unhealthy);
        snapshot.IsHealthy.ShouldBeFalse();
    }

    [Fact]
    public void Serialize_Snapshot_UsesContractStringsInCamelCase()
    {
        var json = JsonSerializer.Serialize(HealthSnapshot.FromDatabase(true), JsonSerializerOptions.Web);

        json.ShouldBe("""{"status":"Healthy","database":"Healthy"}""");
    }
}

public class HealthServiceTests
{
    [Theory]
    [InlineData(true, DatabaseStatus.Healthy)]
    [InlineData(false, DatabaseStatus.Unhealthy)]
    public async Task CheckAsync_ProbeResult_MapsToSnapshot(bool probeResult, DatabaseStatus expected)
    {
        var service = new HealthService(new FakeProbe(probeResult));

        var snapshot = await service.CheckAsync(TestContext.Current.CancellationToken);

        snapshot.Database.ShouldBe(expected);
    }

    private sealed class FakeProbe(bool result) : IDatabaseProbe
    {
        public Task<bool> IsHealthyAsync(CancellationToken cancellationToken) => Task.FromResult(result);
    }
}
