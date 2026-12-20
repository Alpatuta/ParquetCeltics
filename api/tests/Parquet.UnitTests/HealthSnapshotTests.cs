using Parquet.Core.Health;
using Shouldly;

namespace Parquet.UnitTests;

public class HealthSnapshotTests
{
    [Fact]
    public void FromDatabase_DatabaseHealthy_ReturnsHealthyStatusAndDatabase()
    {
        var snapshot = HealthSnapshot.FromDatabase(databaseIsHealthy: true);

        snapshot.Status.ShouldBe("Healthy");
        snapshot.Database.ShouldBe("Healthy");
        snapshot.IsHealthy.ShouldBeTrue();
    }

    [Fact]
    public void FromDatabase_DatabaseDown_ReturnsUnhealthyStatusAndDatabase()
    {
        var snapshot = HealthSnapshot.FromDatabase(databaseIsHealthy: false);

        snapshot.Status.ShouldBe("Unhealthy");
        snapshot.Database.ShouldBe("Unhealthy");
        snapshot.IsHealthy.ShouldBeFalse();
    }
}

public class HealthServiceTests
{
    [Theory]
    [InlineData(true, "Healthy")]
    [InlineData(false, "Unhealthy")]
    public async Task CheckAsync_ProbeResult_MapsToSnapshot(bool probeResult, string expected)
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
