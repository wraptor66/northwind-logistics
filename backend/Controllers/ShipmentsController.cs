using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NorthwindLogistics.Api.Data;
using NorthwindLogistics.Api.Models;

namespace NorthwindLogistics.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class ShipmentsController(NorthwindDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ShipmentDto>>> GetAll(
        [FromQuery] string? status,
        [FromQuery] string? search,
        CancellationToken cancellationToken = default)
    {
        var query = db.Shipments
            .AsNoTracking()
            .Include(s => s.Carrier)
            .Include(s => s.Driver)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(status))
        {
            var canonical = ShipmentStatuses.All.FirstOrDefault(s =>
                string.Equals(s, status, StringComparison.OrdinalIgnoreCase));
            if (canonical is null)
            {
                return BadRequest(new { error = "Unknown shipment status.", allowed = ShipmentStatuses.All });
            }

            query = query.Where(s => s.Status == canonical);
        }

        var items = await query
            .OrderBy(s => s.Id)
            .ToListAsync(cancellationToken);

        IEnumerable<ShipmentDto> result = items.Select(ShipmentDto.FromEntity);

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
    public async Task<IActionResult> GetSummary(CancellationToken cancellationToken = default)
    {
        var statuses = await db.Shipments
            .AsNoTracking()
            .Select(s => s.Status)
            .ToListAsync(cancellationToken);

        return Ok(new
        {
            total = statuses.Count,
            byStatus = ShipmentStatuses.All.ToDictionary(s => s, s => statuses.Count(x => x == s))
        });
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ShipmentDto>> GetById(string id, CancellationToken cancellationToken = default)
    {
        var shipment = await db.Shipments
            .AsNoTracking()
            .Include(s => s.Carrier)
            .Include(s => s.Driver)
            .FirstOrDefaultAsync(s => s.Id.ToLower() == id.ToLower(), cancellationToken);

        return shipment is null ? NotFound() : Ok(ShipmentDto.FromEntity(shipment));
    }

    [HttpPost("{id}/status")]
    [HttpPatch("{id}/status")]
    public async Task<ActionResult<ShipmentDto>> UpdateStatus(
        string id,
        [FromBody] UpdateShipmentStatusRequest request,
        CancellationToken cancellationToken = default)
    {
        var status = ShipmentStatuses.All.FirstOrDefault(s =>
            string.Equals(s, request.Status, StringComparison.OrdinalIgnoreCase));
        if (status is null)
        {
            return BadRequest(new { error = "A valid shipment status is required.", allowed = ShipmentStatuses.All });
        }

        var shipment = await db.Shipments
            .Include(s => s.Carrier)
            .Include(s => s.Driver)
            .FirstOrDefaultAsync(s => s.Id.ToLower() == id.ToLower(), cancellationToken);

        if (shipment is null)
        {
            return NotFound();
        }

        shipment.Status = status;
        await db.SaveChangesAsync(cancellationToken);

        return Ok(ShipmentDto.FromEntity(shipment));
    }
}
