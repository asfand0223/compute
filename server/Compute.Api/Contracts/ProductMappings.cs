using Compute.Api.Entities;

namespace Compute.Api.Contracts;

public static class ProductMappings
{
    public static ProductResponse ToResponse(this Product product) =>
        new(
            product.Id,
            product.Name,
            product.Description,
            product.Price,
            product.ImageUrl,
            product.Stock > 0
        );
}
