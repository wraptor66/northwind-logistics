using System.Net.Mail;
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

    [HttpPatch("{id:int}/contact")]
    public async Task<ActionResult<CarrierSummaryDto>> UpdateContact(
        int id,
        [FromBody] UpdateContactRequest request,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.ContactEmail))
        {
            return BadRequest(new { error = "ContactEmail is required." });
        }

        var email = request.ContactEmail.Trim();

        if (email.Length > 160)
        {
            return BadRequest(new { error = "ContactEmail must not exceed 160 characters." });
        }

        if (!IsValidEmail(email))
        {
            return BadRequest(new { error = "ContactEmail is not a valid email address." });
        }

        var carrier = await db.Carriers
            .Include(c => c.Drivers)
            .Include(c => c.Shipments)
            .FirstOrDefaultAsync(c => c.Id == id, cancellationToken);

        if (carrier is null)
        {
            return NotFound();
        }

        carrier.ContactEmail = email;
        await db.SaveChangesAsync(cancellationToken);

        return Ok(new CarrierSummaryDto(
            carrier.Id,
            carrier.Name,
            carrier.Code,
            carrier.ServiceRegion,
            carrier.ContactEmail,
            carrier.OnTimeRate,
            carrier.IsActive,
            carrier.Drivers.Count,
            carrier.Shipments.Count));
    }

    [HttpPatch("{id:int}/availability")]
    public async Task<ActionResult<CarrierSummaryDto>> UpdateAvailability(
        int id,
        [FromBody] UpdateAvailabilityRequest request,
        CancellationToken cancellationToken = default)
    {
        var carrier = await db.Carriers
            .Include(c => c.Drivers)
            .Include(c => c.Shipments)
            .FirstOrDefaultAsync(c => c.Id == id, cancellationToken);

        if (carrier is null)
        {
            return NotFound();
        }

        carrier.IsActive = request.IsActive;
        await db.SaveChangesAsync(cancellationToken);

        return Ok(new CarrierSummaryDto(
            carrier.Id,
            carrier.Name,
            carrier.Code,
            carrier.ServiceRegion,
            carrier.ContactEmail,
            carrier.OnTimeRate,
            carrier.IsActive,
            carrier.Drivers.Count,
            carrier.Shipments.Count));
    }

    private static bool IsValidEmail(string email)
    {
        try
        {
            var addr = new MailAddress(email);
            return addr.Address == email;
        }
        catch
        {
            return false;
        }
    }
}
