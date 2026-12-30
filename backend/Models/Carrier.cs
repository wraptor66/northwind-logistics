namespace NorthwindLogistics.Api.Models;

public sealed class Carrier
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string ServiceRegion { get; set; } = string.Empty;
    public string ContactEmail { get; set; } = string.Empty;
    public decimal OnTimeRate { get; set; }
    public bool IsActive { get; set; } = true;

    public ICollection<Driver> Drivers { get; set; } = new List<Driver>();
    public ICollection<Shipment> Shipments { get; set; } = new List<Shipment>();
}

public sealed record CarrierSummaryDto(
    int Id,
    string Name,
    string Code,
    string ServiceRegion,
    string ContactEmail,
    decimal OnTimeRate,
    bool IsActive,
    int DriverCount,
    int ShipmentCount);

public sealed record UpdateContactRequest(string? ContactEmail);

public sealed record UpdateAvailabilityRequest(bool IsActive);
