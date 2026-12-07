using System.Net;
using System.Net.Http.Json;
using Compute.Api.Contracts;
using Compute.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace Compute.Api.Tests;

public class OrdersTests(ApiFactory factory) : IClassFixture<ApiFactory>, IAsyncLifetime
{
    private const string OrdersUrl = "/api/orders";

    private readonly HttpClient _client = factory.CreateClient();

    public Task InitializeAsync() => factory.ResetDatabaseAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static Product NewProduct(string name, decimal price = 100m, int stock = 10) =>
        new()
        {
            Name = name,
            Price = price,
            Stock = stock,
            IsActive = true,
        };

    private static CreateOrderRequest NewRequest(
        Guid? key = null,
        params CreateOrderItemRequest[] items
    ) =>
        new(
            key ?? Guid.NewGuid(),
            "test@example.com",
            "Test Customer",
            null,
            "1 Test Street",
            null,
            "London",
            "SW1A 1AA",
            items.ToList()
        );

    private Task<int> GetStock(long productId) =>
        factory.QueryAsync(db =>
            db.Products.Where(p => p.Id == productId).Select(p => p.Stock).SingleAsync()
        );

    private Task<int> CountOrders() => factory.QueryAsync(db => db.Orders.CountAsync());

    [Fact]
    public async Task Create_ValidRequest_Returns201WithServerCalculatedTotal()
    {
        var cpu = NewProduct("CPU", price: 239.99m);
        await factory.SeedAsync(cpu);

        var response = await _client.PostAsJsonAsync(
            OrdersUrl,
            NewRequest(items: new CreateOrderItemRequest(cpu.Id, 2))
        );

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var order = await response.Content.ReadFromJsonAsync<OrderResponse>();
        Assert.NotNull(order);
        Assert.Equal("pending", order.Status);
        Assert.Equal(479.98m, order.Total);
        Assert.NotEqual(Guid.Empty, order.Reference);
    }

    [Fact]
    public async Task Create_ValidRequest_ReducesStock()
    {
        var cpu = NewProduct("CPU", stock: 10);
        await factory.SeedAsync(cpu);

        await _client.PostAsJsonAsync(
            OrdersUrl,
            NewRequest(items: new CreateOrderItemRequest(cpu.Id, 3))
        );

        Assert.Equal(7, await GetStock(cpu.Id));
    }

    [Fact]
    public async Task Create_SameKeyTwice_ReturnsSameOrderAndReducesStockOnce()
    {
        var cpu = NewProduct("CPU", stock: 10);
        await factory.SeedAsync(cpu);
        var request = NewRequest(items: new CreateOrderItemRequest(cpu.Id, 2));

        var first = await _client.PostAsJsonAsync(OrdersUrl, request);
        var second = await _client.PostAsJsonAsync(OrdersUrl, request);

        Assert.Equal(HttpStatusCode.Created, first.StatusCode);
        Assert.Equal(HttpStatusCode.OK, second.StatusCode);

        var firstOrder = await first.Content.ReadFromJsonAsync<OrderResponse>();
        var secondOrder = await second.Content.ReadFromJsonAsync<OrderResponse>();
        Assert.Equal(firstOrder!.Reference, secondOrder!.Reference);

        Assert.Equal(1, await CountOrders());
        Assert.Equal(8, await GetStock(cpu.Id));
    }

    [Fact]
    public async Task Create_NotEnoughStock_Returns409AndChangesNothing()
    {
        var gpu = NewProduct("GPU", stock: 1);
        await factory.SeedAsync(gpu);

        var response = await _client.PostAsJsonAsync(
            OrdersUrl,
            NewRequest(items: new CreateOrderItemRequest(gpu.Id, 2))
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(1, await GetStock(gpu.Id));
        Assert.Equal(0, await CountOrders());
    }

    [Fact]
    public async Task Create_SecondItemOutOfStock_RollsBackFirstItemStock()
    {
        var cpu = NewProduct("CPU", stock: 10);
        var gpu = NewProduct("GPU", stock: 0);
        await factory.SeedAsync(cpu, gpu);

        var response = await _client.PostAsJsonAsync(
            OrdersUrl,
            NewRequest(
                items:
                [
                    new CreateOrderItemRequest(cpu.Id, 2),
                    new CreateOrderItemRequest(gpu.Id, 1),
                ]
            )
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(10, await GetStock(cpu.Id));
        Assert.Equal(0, await CountOrders());
    }

    [Fact]
    public async Task Create_UnknownProduct_Returns400()
    {
        var response = await _client.PostAsJsonAsync(
            OrdersUrl,
            NewRequest(items: new CreateOrderItemRequest(999, 1))
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(0, await CountOrders());
    }

    [Fact]
    public async Task Create_DuplicateProductLines_AreMerged()
    {
        var cpu = NewProduct("CPU", price: 100m, stock: 10);
        await factory.SeedAsync(cpu);

        var response = await _client.PostAsJsonAsync(
            OrdersUrl,
            NewRequest(
                items:
                [
                    new CreateOrderItemRequest(cpu.Id, 1),
                    new CreateOrderItemRequest(cpu.Id, 2),
                ]
            )
        );

        var order = await response.Content.ReadFromJsonAsync<OrderResponse>();
        var item = Assert.Single(order!.Items);
        Assert.Equal(3, item.Quantity);
        Assert.Equal(7, await GetStock(cpu.Id));
    }

    [Fact]
    public async Task Create_InvalidEmail_Returns400()
    {
        var request = NewRequest(items: new CreateOrderItemRequest(1, 1)) with
        {
            Email = "not-an-email",
        };

        var response = await _client.PostAsJsonAsync(OrdersUrl, request);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Create_NoItems_Returns400()
    {
        var response = await _client.PostAsJsonAsync(OrdersUrl, NewRequest());

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task GetByReference_Exists_ReturnsOrderWithItems()
    {
        var cpu = NewProduct("CPU", price: 100m);
        await factory.SeedAsync(cpu);
        var created = await _client.PostAsJsonAsync(
            OrdersUrl,
            NewRequest(items: new CreateOrderItemRequest(cpu.Id, 2))
        );
        var createdOrder = await created.Content.ReadFromJsonAsync<OrderResponse>();

        var response = await _client.GetAsync($"{OrdersUrl}/{createdOrder!.Reference}");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var order = await response.Content.ReadFromJsonAsync<OrderResponse>();
        Assert.Equal(createdOrder.Reference, order!.Reference);
        Assert.Equal(200m, order.Total);
        var item = Assert.Single(order.Items);
        Assert.Equal("CPU", item.ProductName);
    }

    [Fact]
    public async Task GetByReference_Unknown_Returns404()
    {
        var response = await _client.GetAsync($"{OrdersUrl}/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Create_LocationHeader_PointsToTheOrder()
    {
        var cpu = NewProduct("CPU");
        await factory.SeedAsync(cpu);

        var created = await _client.PostAsJsonAsync(
            OrdersUrl,
            NewRequest(items: new CreateOrderItemRequest(cpu.Id, 1))
        );
        var response = await _client.GetAsync(created.Headers.Location);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Create_SameKeyConcurrently_CreatesOneOrderAndAllSucceed()
    {
        var cpu = NewProduct("CPU", stock: 100);
        await factory.SeedAsync(cpu);
        var request = NewRequest(items: new CreateOrderItemRequest(cpu.Id, 1));

        var responses = await Task.WhenAll(
            Enumerable.Range(0, 10).Select(_ => _client.PostAsJsonAsync(OrdersUrl, request))
        );

        Assert.All(responses, r => Assert.True(r.IsSuccessStatusCode, $"Got {r.StatusCode}"));

        var references = await Task.WhenAll(
            responses.Select(async r =>
                (await r.Content.ReadFromJsonAsync<OrderResponse>())!.Reference
            )
        );
        Assert.Single(references.Distinct());

        Assert.Equal(1, await CountOrders());
        Assert.Equal(99, await GetStock(cpu.Id));
    }
}
