using Compute.Api.Contracts;
using Compute.Api.Entities;
using Compute.Api.Repositories;

namespace Compute.Api.Services;

public interface IOrderService
{
    Task<CreateOrderResult> CreateAsync(CreateOrderRequest request, CancellationToken ct = default);
    Task<OrderResponse?> GetByReferenceAsync(Guid reference, CancellationToken ct = default);
}

public class OrderService(
    IOrderRepository orders,
    IProductRepository products,
    IUnitOfWork unitOfWork
) : IOrderService
{
    public async Task<CreateOrderResult> CreateAsync(
        CreateOrderRequest request,
        CancellationToken ct = default
    )
    {
        // 1. Same checkout submitted again? Return the existing order.
        var existing = await orders.GetByIdempotencyKeyAsync(request.IdempotencyKey, ct);
        if (existing is not null)
            return new(CreateOrderStatus.AlreadyExists, existing.ToResponse());

        // 2. Merge duplicate lines (same product sent twice).
        var lines = request
            .Items.GroupBy(i => i.ProductId)
            .Select(g => (ProductId: g.Key, Quantity: g.Sum(i => i.Quantity)))
            .ToList();

        // 3. Load real products and check they all exist and are active.
        var found = await products.GetActiveByIdsAsync(lines.Select(l => l.ProductId), ct);
        var productsById = found.ToDictionary(p => p.Id);

        var missing = lines
            .Where(l => !productsById.ContainsKey(l.ProductId))
            .Select(l => l.ProductId)
            .ToList();
        if (missing.Count > 0)
            return new(
                CreateOrderStatus.InvalidProducts,
                Error: $"Products not available: {string.Join(", ", missing)}"
            );

        // 4. Reduce stock and save the order in one transaction.
        try
        {
            await using var transaction = await unitOfWork.BeginTransactionAsync(ct);

            foreach (var line in lines)
            {
                if (!await products.TryReduceStockAsync(line.ProductId, line.Quantity, ct))
                    return new(
                        CreateOrderStatus.OutOfStock,
                        Error: $"Not enough stock for {productsById[line.ProductId].Name}"
                    );
            }

            var order = new Order
            {
                IdempotencyKey = request.IdempotencyKey,
                Email = request.Email,
                FullName = request.FullName,
                Phone = request.Phone,
                AddressLine1 = request.AddressLine1,
                AddressLine2 = request.AddressLine2,
                City = request.City,
                Postcode = request.Postcode,
                Items = lines
                    .Select(l => new OrderItem
                    {
                        ProductId = l.ProductId,
                        ProductName = productsById[l.ProductId].Name,
                        Quantity = l.Quantity,
                        UnitPrice = productsById[l.ProductId].Price,
                    })
                    .ToList(),
            };
            order.Total = order.Items.Sum(i => i.UnitPrice * i.Quantity);

            orders.Add(order);
            await unitOfWork.SaveChangesAsync(ct);
            await transaction.CommitAsync(ct);

            return new(CreateOrderStatus.Created, order.ToResponse());
        }
        catch (UniqueConstraintException)
        {
            // Another request with the same key saved first. Return that order.
            var winner = await orders.GetByIdempotencyKeyAsync(request.IdempotencyKey, ct);
            if (winner is null)
                throw;

            return new(CreateOrderStatus.AlreadyExists, winner.ToResponse());
        }
    }

    public async Task<OrderResponse?> GetByReferenceAsync(
        Guid reference,
        CancellationToken ct = default
    )
    {
        var order = await orders.GetByReferenceAsync(reference, ct);
        return order?.ToResponse();
    }
}
