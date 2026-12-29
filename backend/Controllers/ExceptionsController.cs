using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NorthwindLogistics.Api.Data;
using NorthwindLogistics.Api.Models;

namespace NorthwindLogistics.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class ExceptionsController(NorthwindDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ShipmentExceptionDto>>> GetAll(
        [FromQuery] bool? resolved,
        CancellationToken cancellationToken = default)
    {
        var query = db.ShipmentExceptions.AsNoTracking().AsQueryable();

        if (resolved.HasValue)
        {
            query = query.Where(e => e.Resolved == resolved.Value);
        }

        var items = await query
            .OrderByDescending(e => e.ReportedAtUtc)
            .Select(e => new ShipmentExceptionDto(
                e.Id,
                e.ShipmentId,
                e.Code,
                e.Severity,
                e.Description,
                e.ReportedAtUtc,
                e.Resolved))
            .ToListAsync(cancellationToken);

        return Ok(items);
    }
}
