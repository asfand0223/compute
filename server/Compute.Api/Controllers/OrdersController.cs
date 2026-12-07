using Compute.Api.Contracts;
using Compute.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace Compute.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController(IOrderService orderService) : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Create(CreateOrderRequest request, CancellationToken ct)
    {
        var result = await orderService.CreateAsync(request, ct);

        return result.Status switch
        {
            CreateOrderStatus.Created => Created(
                $"/api/orders/{result.Order!.Reference}",
                result.Order
            ),
            CreateOrderStatus.AlreadyExists => Ok(result.Order),
            CreateOrderStatus.InvalidProducts => Problem(
                result.Error,
                statusCode: StatusCodes.Status400BadRequest
            ),
            CreateOrderStatus.OutOfStock => Problem(
                result.Error,
                statusCode: StatusCodes.Status409Conflict
            ),
            _ => Problem(statusCode: StatusCodes.Status500InternalServerError),
        };
    }

    [HttpGet("{reference:guid}")]
    public async Task<IActionResult> GetByReference(Guid reference, CancellationToken ct)
    {
        var order = await orderService.GetByReferenceAsync(reference, ct);
        return order is null ? NotFound() : Ok(order);
    }
}
