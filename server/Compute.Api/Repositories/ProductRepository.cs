using Compute.Api.Data;
using Compute.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace Compute.Api.Repositories;

public interface IProductRepository
{
    Task<List<Product>> GetActiveAsync(CancellationToken ct = default);
    Task<Product?> GetActiveByIdAsync(long id, CancellationToken ct = default);
}

public class ProductRepository(AppDbContext db) : IProductRepository
{
    public Task<List<Product>> GetActiveAsync(CancellationToken ct = default) =>
        db.Products.AsNoTracking().Where(p => p.IsActive).ToListAsync(ct);

    public Task<Product?> GetActiveByIdAsync(long id, CancellationToken ct = default) =>
        db.Products.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id && p.IsActive, ct);
}
