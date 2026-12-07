using Compute.Api.Data;
using Compute.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace Compute.Api.Repositories;

public interface IOrderRepository
{
    Task<Order?> GetByIdempotencyKeyAsync(Guid key, CancellationToken ct = default);
    void Add(Order order);
    Task<Order?> GetByReferenceAsync(Guid reference, CancellationToken ct = default);
}

public class OrderRepository(AppDbContext db) : IOrderRepository
{
    public Task<Order?> GetByIdempotencyKeyAsync(Guid key, CancellationToken ct = default) =>
        db
            .Orders.AsNoTracking()
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.IdempotencyKey == key, ct);

    public void Add(Order order) => db.Orders.Add(order);

    public Task<Order?> GetByReferenceAsync(Guid reference, CancellationToken ct = default) =>
        db
            .Orders.AsNoTracking()
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Reference == reference, ct);
}
