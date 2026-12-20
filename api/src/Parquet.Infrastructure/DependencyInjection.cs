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
        // The connection string is resolved lazily (when a context is created) so a missing value fails
        // with a clear message at first use, and so tests can override configuration.
        services.AddDbContextFactory<ParquetDbContext>(options =>
        {
            var connectionString = configuration.GetConnectionString(ConnectionStringName);
            if (string.IsNullOrWhiteSpace(connectionString))
            {
                throw new InvalidOperationException(
                    $"Missing connection string '{ConnectionStringName}'. Set the environment variable ConnectionStrings__{ConnectionStringName}.");
            }

            options.UseNpgsql(connectionString);
        });

        // Scoped context for future endpoints, created from the factory.
        services.AddScoped(sp => sp.GetRequiredService<IDbContextFactory<ParquetDbContext>>().CreateDbContext());

        services.AddScoped<IDatabaseProbe, DatabaseProbe>();
        services.AddScoped<HealthService>();

        return services;
    }
}
