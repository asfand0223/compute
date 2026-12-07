namespace Compute.Api.Contracts;

public record OrderResponse(
    Guid Reference,
    string Status,
    decimal Total,
    List<OrderItemResponse> Items,
    DateTime CreatedAt
);

public record OrderItemResponse(
    long ProductId,
    string ProductName,
    int Quantity,
    decimal UnitPrice,
    decimal LineTotal
);
