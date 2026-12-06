using Compute.Api.Contracts;
using Compute.Api.Repositories;

namespace Compute.Api.Services;

public interface IProductService
{
    Task<List<ProductResponse>> GetAllAsync(CancellationToken ct = default);
    Task<ProductResponse?> GetByIdAsync(long id, CancellationToken ct = default);
}

public class ProductService(IProductRepository products) : IProductService
{
    public async Task<List<ProductResponse>> GetAllAsync(CancellationToken ct = default)
    {
        var items = await products.GetActiveAsync(ct);
        return items.Select(p => p.ToResponse()).ToList();
    }

    public async Task<ProductResponse?> GetByIdAsync(long id, CancellationToken ct = default)
    {
        var product = await products.GetActiveByIdAsync(id, ct);
        return product?.ToResponse();
    }
}
