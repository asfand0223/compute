using Compute.Api.Data;
using Compute.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace Compute.Api.Repositories;

public interface IProductRepository
{
    Task<List<Product>> GetActiveAsync(CancellationToken ct = default);
    Task<Product?> GetActiveByIdAsync(long id, CancellationToken ct = default);
    Task<List<Product>> GetActiveByIdsAsync(IEnumerable<long> ids, CancellationToken ct = default);
    Task<bool> TryReduceStockAsync(long productId, int quantity, CancellationToken ct = default);
}

public class ProductRepository(AppDbContext db) : IProductRepository
{
    public Task<List<Product>> GetActiveAsync(CancellationToken ct = default) =>
        db.Products.AsNoTracking().Where(p => p.IsActive).ToListAsync(ct);

    public Task<Product?> GetActiveByIdAsync(long id, CancellationToken ct = default) =>
        db.Products.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id && p.IsActive, ct);

    public Task<List<Product>> GetActiveByIdsAsync(
        IEnumerable<long> ids,
        CancellationToken ct = default
    ) => db.Products.AsNoTracking().Where(p => ids.Contains(p.Id) && p.IsActive).ToListAsync(ct);

    public async Task<bool> TryReduceStockAsync(
        long productId,
        int quantity,
        CancellationToken ct = default
    )
    {
        var updated = await db
            .Products.Where(p => p.Id == productId && p.Stock >= quantity)
            .ExecuteUpdateAsync(
                s =>
                    s.SetProperty(p => p.Stock, p => p.Stock - quantity)
                        .SetProperty(p => p.UpdatedAt, DateTime.UtcNow),
                ct
            );

        return updated == 1;
    }
}
