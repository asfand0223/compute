using System.ComponentModel.DataAnnotations;

namespace Compute.Api.Contracts;

public record CreateOrderRequest(
    [Required] Guid IdempotencyKey,
    [Required, EmailAddress] string Email,
    [Required, MaxLength(200)] string FullName,
    [Phone] string? Phone,
    [Required, MaxLength(200)] string AddressLine1,
    [MaxLength(200)] string? AddressLine2,
    [Required, MaxLength(100)] string City,
    [Required, MaxLength(20)] string Postcode,
    [Required, MinLength(1)] List<CreateOrderItemRequest> Items
);

public record CreateOrderItemRequest(
    [Range(1, long.MaxValue)] long ProductId,
    [Range(1, 100)] int Quantity
);
