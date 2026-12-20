using Microsoft.EntityFrameworkCore;

namespace Parquet.Infrastructure.Persistence;

public sealed class ParquetDbContext(DbContextOptions<ParquetDbContext> options) : DbContext(options);
