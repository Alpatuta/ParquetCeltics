using Microsoft.AspNetCore.Http.HttpResults;
using Parquet.Core.Health;

namespace Parquet.Api.Endpoints;

public static class HealthEndpoints
{
    public static IEndpointRouteBuilder MapHealthEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/health").WithTags("health");

        group.MapGet("/", GetHealthAsync)
            .WithName("getHealth")
            .WithSummary("Liveness and database connectivity");

        return app;
    }

    // 200 when the database answers. 503 with the same body when it does not (see README: contract change proposed).
    private static async Task<Results<Ok<HealthSnapshot>, JsonHttpResult<HealthSnapshot>>> GetHealthAsync(
        HealthService healthService,
        CancellationToken cancellationToken)
    {
        var snapshot = await healthService.CheckAsync(cancellationToken);

        return snapshot.IsHealthy
            ? TypedResults.Ok(snapshot)
            : TypedResults.Json(snapshot, statusCode: StatusCodes.Status503ServiceUnavailable);
    }
}
