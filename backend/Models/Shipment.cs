namespace NorthwindLogistics.Api.Models;

public static class ShipmentStatuses
{
    public const string AwaitingDispatch = "Awaiting Dispatch";
    public const string InTransit = "In Transit";
    public const string Delayed = "Delayed";
    public const string Delivered = "Delivered";

    public static readonly string[] All = [AwaitingDispatch, InTransit, Delayed, Delivered];
}

public sealed class Shipment
{
    public string Id { get; set; } = string.Empty;
    public string Customer { get; set; } = string.Empty;
    public string Origin { get; set; } = string.Empty;
    public string Destination { get; set; } = string.Empty;
    public int CarrierId { get; set; }
    public int? DriverId { get; set; }
    public string Status { get; set; } = ShipmentStatuses.AwaitingDispatch;
    public string Priority { get; set; } = "Normal";
    public DateOnly EstimatedDelivery { get; set; }
    public int Packages { get; set; }
    public decimal WeightKg { get; set; }

    public Carrier? Carrier { get; set; }
    public Driver? Driver { get; set; }
    public ICollection<ShipmentException> Exceptions { get; set; } = new List<ShipmentException>();
}

public sealed record ShipmentDto(
    string Id,
    string Customer,
    string Origin,
    string Destination,
    string Carrier,
    string? Driver,
    string Status,
    string Priority,
    DateOnly EstimatedDelivery,
    int Packages,
    decimal WeightKg)
{
    public static ShipmentDto FromEntity(Shipment entity) => new(
        entity.Id,
        entity.Customer,
        entity.Origin,
        entity.Destination,
        entity.Carrier?.Name ?? string.Empty,
        entity.Driver?.FullName,
        entity.Status,
        entity.Priority,
        entity.EstimatedDelivery,
        entity.Packages,
        entity.WeightKg);
}

public sealed record UpdateShipmentStatusRequest(string? Status);
