namespace NorthwindLogistics.Api.Models;

/// <summary>
/// Represents an operational exception raised on a shipment.
/// Named ShipmentException to avoid colliding with System.Exception.
/// </summary>
public sealed class ShipmentException
{
    public int Id { get; set; }
    public string ShipmentId { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string Severity { get; set; } = "Medium";
    public string Description { get; set; } = string.Empty;
    public DateTime ReportedAtUtc { get; set; }
    public bool Resolved { get; set; }

    public Shipment? Shipment { get; set; }
}

public sealed record ShipmentExceptionDto(
    int Id,
    string ShipmentId,
    string Code,
    string Severity,
    string Description,
    DateTime ReportedAtUtc,
    bool Resolved);
