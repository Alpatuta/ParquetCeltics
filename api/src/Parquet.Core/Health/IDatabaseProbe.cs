namespace Parquet.Core.Health;

/// <summary>Checks whether the database answers. Implementations must not throw.</summary>
public interface IDatabaseProbe
{
    Task<bool> IsHealthyAsync(CancellationToken cancellationToken);
}
