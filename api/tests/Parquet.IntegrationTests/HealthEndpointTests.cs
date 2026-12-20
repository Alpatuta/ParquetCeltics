using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Shouldly;

namespace Parquet.IntegrationTests;

public class HealthEndpointTests(PostgresFixture postgres) : IClassFixture<PostgresFixture>
{
    [Fact]
    public async Task GetHealth_DatabaseUp_Returns200WithHealthyBody()
    {
        await using var factory = new ParquetApiFactory(postgres.ConnectionString);
        using var client = factory.CreateClient();

        var response = await client.GetAsync("/health", TestContext.Current.CancellationToken);

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        body.GetProperty("status").GetString().ShouldBe("Healthy");
        body.GetProperty("database").GetString().ShouldBe("Healthy");
        body.EnumerateObject().Select(p => p.Name).Order().ShouldBe(["database", "status"]);
    }
}

/// <summary>Does not need Docker: points the API at a port where nothing listens.</summary>
public class HealthEndpointWithoutDatabaseTests
{
    [Fact]
    public async Task GetHealth_DatabaseDown_Returns503WithUnhealthyBody()
    {
        const string unreachable = "Host=127.0.0.1;Port=1;Database=celtics;Username=x;Password=x;Timeout=2;Pooling=false";
        await using var factory = new ParquetApiFactory(unreachable);
        using var client = factory.CreateClient();

        var response = await client.GetAsync("/health", TestContext.Current.CancellationToken);

        response.StatusCode.ShouldBe(HttpStatusCode.ServiceUnavailable);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        body.GetProperty("status").GetString().ShouldBe("Unhealthy");
        body.GetProperty("database").GetString().ShouldBe("Unhealthy");
    }
}
