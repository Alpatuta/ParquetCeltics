using Parquet.Api.Configuration;
using Parquet.Api.Endpoints;
using Parquet.Infrastructure;

const string CorsPolicy = "Web";

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddProblemDetails();
builder.Services.AddOpenApi();
builder.Services.AddInfrastructure(builder.Configuration);

var allowedOrigins = CorsOrigins.Parse(builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>());
builder.Services.AddCors(options =>
    options.AddPolicy(CorsPolicy, policy => policy
        .WithOrigins(allowedOrigins)
        .AllowAnyHeader()
        .AllowAnyMethod()));

var app = builder.Build();

// CORS first so error responses (404, 500, ...) also carry the CORS headers.
app.UseCors(CorsPolicy);
app.UseExceptionHandler();
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapHealthEndpoints();

app.Run();

public partial class Program;
