using Compute.Api.Contracts;

namespace Compute.Api.Services;

public enum CreateOrderStatus
{
    Created,
    AlreadyExists,
    InvalidProducts,
    OutOfStock,
}

public record CreateOrderResult(
    CreateOrderStatus Status,
    OrderResponse? Order = null,
    string? Error = null
);
