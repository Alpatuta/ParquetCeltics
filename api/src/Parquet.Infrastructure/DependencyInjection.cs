using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Parquet.Core.Health;
using Parquet.Infrastructure.Health;
using Parquet.Infrastructure.Persistence;

namespace Parquet.Infrastructure;

public static class DependencyInjection
{
    public const string ConnectionStringName = "Celtics";

    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        // The connection string is resolved lazily so a missing value fails with a clear
        // message when the database is first used, and so tests can override configuration.
        services.AddDbContext<ParquetDbContext>(options =>
        {
            var connectionString = configuration.GetConnectionString(ConnectionStringName)
                ?? throw new InvalidOperationException(
                    $"Missing connection string '{ConnectionStringName}'. Set the environment variable ConnectionStrings__{ConnectionStringName}.");
            options.UseNpgsql(connectionString);
        });

        services.AddScoped<IDatabaseProbe, DatabaseProbe>();
        services.AddScoped<HealthService>();

        return services;
    }
}
