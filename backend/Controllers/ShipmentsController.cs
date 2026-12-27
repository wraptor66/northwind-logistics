using Microsoft.AspNetCore.Mvc;
using NorthwindLogistics.Api.Data;
using NorthwindLogistics.Api.Models;

namespace NorthwindLogistics.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class ShipmentsController(ShipmentStore store) : ControllerBase
{
    [HttpGet]
    public ActionResult<IEnumerable<Shipment>> GetAll([FromQuery] string? status, [FromQuery] string? search)
    {
        IEnumerable<Shipment> result = store.GetAll();

        if (!string.IsNullOrWhiteSpace(status))
        {
            var canonical = ShipmentStatuses.All.FirstOrDefault(s => string.Equals(s, status, StringComparison.OrdinalIgnoreCase));
            if (canonical is null)
                return BadRequest(new { error = "Unknown shipment status.", allowed = ShipmentStatuses.All });
            result = result.Where(s => s.Status == canonical);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            result = result.Where(s =>
                new[] { s.Id, s.Customer, s.Origin, s.Destination, s.Carrier }
                    .Any(value => value.Contains(term, StringComparison.OrdinalIgnoreCase)));
        }

        return Ok(result.ToArray());
    }

    [HttpGet("summary")]
    public IActionResult GetSummary()
    {
        var shipments = store.GetAll();
        return Ok(new
        {
            total = shipments.Count,
            byStatus = ShipmentStatuses.All.ToDictionary(s => s, s => shipments.Count(x => x.Status == s))
        });
    }

    [HttpGet("{id}")]
    public ActionResult<Shipment> GetById(string id)
    {
        var shipment = store.Get(id);
        return shipment is null ? NotFound() : Ok(shipment);
    }

    [HttpPatch("{id}/status")]
    public ActionResult<Shipment> UpdateStatus(string id, [FromBody] UpdateShipmentStatusRequest request)
    {
        var status = ShipmentStatuses.All.FirstOrDefault(s => string.Equals(s, request.Status, StringComparison.OrdinalIgnoreCase));
        if (status is null)
            return BadRequest(new { error = "A valid shipment status is required.", allowed = ShipmentStatuses.All });

        var updated = store.UpdateStatus(id, status);
        return updated is null ? NotFound() : Ok(updated);
    }
}
