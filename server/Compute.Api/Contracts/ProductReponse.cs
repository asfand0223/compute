namespace Compute.Api.Contracts;

public record ProductResponse(
    long Id,
    string Name,
    string? Description,
    decimal Price,
    string? ImageUrl,
    bool InStock
);
