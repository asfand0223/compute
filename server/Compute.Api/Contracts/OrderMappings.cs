using Compute.Api.Entities;

namespace Compute.Api.Contracts;

public static class OrderMappings
{
    public static OrderResponse ToResponse(this Order order) =>
        new(
            order.Reference,
            order.Status,
            order.Total,
            order
                .Items.Select(i => new OrderItemResponse(
                    i.ProductId,
                    i.ProductName,
                    i.Quantity,
                    i.UnitPrice,
                    i.UnitPrice * i.Quantity
                ))
                .ToList(),
            order.CreatedAt
        );
}
