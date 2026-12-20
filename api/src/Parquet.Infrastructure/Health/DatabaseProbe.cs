using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Parquet.Core.Health;
using Parquet.Infrastructure.Persistence;

namespace Parquet.Infrastructure.Health;

public sealed partial class DatabaseProbe(ParquetDbContext dbContext, ILogger<DatabaseProbe> logger) : IDatabaseProbe
{
    private static readonly TimeSpan Timeout = TimeSpan.FromSeconds(3);

    public async Task<bool> IsHealthyAsync(CancellationToken cancellationToken)
    {
        using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        timeout.CancelAfter(Timeout);

        try
        {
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
            LogFailure(ex);
            return false;
        }
    }

    [LoggerMessage(Level = LogLevel.Warning, Message = "Database health check timed out after {TimeoutSeconds}s")]
    private partial void LogTimeout(double timeoutSeconds);

    [LoggerMessage(Level = LogLevel.Warning, Message = "Database health check failed")]
    private partial void LogFailure(Exception exception);
}
