using System.Net;
using System.Net.Http.Json;
using Compute.Api.Contracts;
using Compute.Api.Entities;

namespace Compute.Api.Tests;

public class ProductsTests(ApiFactory factory) : IClassFixture<ApiFactory>, IAsyncLifetime
{
    private readonly HttpClient _client = factory.CreateClient();

    public Task InitializeAsync() => factory.ResetDatabaseAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static Product NewProduct(string name, bool isActive = true, int stock = 10) =>
        new()
        {
            Name = name,
            Price = 99.99m,
            Stock = stock,
            IsActive = isActive,
        };

    [Fact]
    public async Task GetAll_EmptyDatabase_ReturnsEmptyList()
    {
        var products = await _client.GetFromJsonAsync<List<ProductResponse>>("/api/products");

        Assert.NotNull(products);
        Assert.Empty(products);
    }

    [Fact]
    public async Task GetAll_WithProducts_ReturnsAll()
    {
        await factory.SeedAsync(NewProduct("CPU"), NewProduct("GPU"));

        var products = await _client.GetFromJsonAsync<List<ProductResponse>>("/api/products");

        Assert.NotNull(products);
        Assert.Equal(2, products.Count);
    }

    [Fact]
    public async Task GetAll_InactiveProduct_IsExcluded()
    {
        await factory.SeedAsync(NewProduct("CPU"), NewProduct("Old GPU", isActive: false));

        var products = await _client.GetFromJsonAsync<List<ProductResponse>>("/api/products");

        Assert.NotNull(products);
        var product = Assert.Single(products);
        Assert.Equal("CPU", product.Name);
    }

    [Fact]
    public async Task GetById_Exists_ReturnsProduct()
    {
        var seeded = NewProduct("CPU");
        await factory.SeedAsync(seeded);

        var response = await _client.GetAsync($"/api/products/{seeded.Id}");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var product = await response.Content.ReadFromJsonAsync<ProductResponse>();
        Assert.NotNull(product);
        Assert.Equal("CPU", product.Name);
        Assert.True(product.InStock);
    }

    [Fact]
    public async Task GetById_ZeroStock_ReturnsNotInStock()
    {
        var seeded = NewProduct("GPU", stock: 0);
        await factory.SeedAsync(seeded);

        var product = await _client.GetFromJsonAsync<ProductResponse>($"/api/products/{seeded.Id}");

        Assert.NotNull(product);
        Assert.False(product.InStock);
    }

    [Fact]
    public async Task GetById_NotFound_Returns404()
    {
        var response = await _client.GetAsync("/api/products/999");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task GetById_Inactive_Returns404()
    {
        var seeded = NewProduct("Old GPU", isActive: false);
        await factory.SeedAsync(seeded);

        var response = await _client.GetAsync($"/api/products/{seeded.Id}");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
