using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NorthwindLogistics.Api.Data;
using NorthwindLogistics.Api.Models;

namespace NorthwindLogistics.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class CarriersController(NorthwindDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<CarrierSummaryDto>>> GetAll(CancellationToken cancellationToken = default)
    {
        var carriers = await db.Carriers
            .AsNoTracking()
            .Include(c => c.Drivers)
            .Include(c => c.Shipments)
            .OrderBy(c => c.Name)
            .Select(c => new CarrierSummaryDto(
                c.Id,
                c.Name,
                c.Code,
                c.ServiceRegion,
                c.ContactEmail,
                c.OnTimeRate,
                c.IsActive,
                c.Drivers.Count,
                c.Shipments.Count))
            .ToListAsync(cancellationToken);

        return Ok(carriers);
    }
}
