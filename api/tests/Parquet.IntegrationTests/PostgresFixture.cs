using Testcontainers.PostgreSql;

namespace Parquet.IntegrationTests;

/// <summary>Starts one disposable Postgres per test class. Fails loudly (never skips) when Docker is unavailable.</summary>
public sealed class PostgresFixture : IAsyncLifetime
{
    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder("postgres:17-alpine").Build();

    public string ConnectionString => _container.GetConnectionString();

    public async ValueTask InitializeAsync()
    {
        try
        {
            await _container.StartAsync();
        }
        catch (Exception ex)
        {
            throw new InvalidOperationException(
                "Could not start the Postgres test container. Integration tests need Docker running (start Docker Desktop and retry).",
                ex);
        }
    }

    public async ValueTask DisposeAsync() => await _container.DisposeAsync();
}
