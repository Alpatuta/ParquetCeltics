using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Parquet.Core.Health;
using Parquet.Infrastructure.Persistence;

namespace Parquet.Infrastructure.Health;

public sealed partial class DatabaseProbe(IServiceProvider services, ILogger<DatabaseProbe> logger) : IDatabaseProbe
{
    private static readonly TimeSpan Timeout = TimeSpan.FromSeconds(3);

    public async Task<bool> IsHealthyAsync(CancellationToken cancellationToken)
    {
        using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        timeout.CancelAfter(Timeout);

        try
        {
            // Resolved inside the try: building the options validates the connection string and may throw.
            var dbContextFactory = services.GetRequiredService<IDbContextFactory<ParquetDbContext>>();
            await using var dbContext = await dbContextFactory.CreateDbContextAsync(timeout.Token);
            await dbContext.Database.ExecuteSqlRawAsync("SELECT 1", timeout.Token);
            return true;
        }
        catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
        {
            LogTimeout(Timeout.TotalSeconds);
            return false;
        }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            LogFailure(ex.GetType().Name, ex.Message);
            return false;
        }
    }

    [LoggerMessage(Level = LogLevel.Warning, Message = "Database health check timed out after {TimeoutSeconds}s")]
    private partial void LogTimeout(double timeoutSeconds);

    [LoggerMessage(Level = LogLevel.Warning, Message = "Database health check failed: {ExceptionType}: {Reason}")]
    private partial void LogFailure(string exceptionType, string reason);
}
