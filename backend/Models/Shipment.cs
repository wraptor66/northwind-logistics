namespace NorthwindLogistics.Api.Models;

public static class ShipmentStatuses
{
    public const string AwaitingDispatch = "Awaiting Dispatch";
    public const string InTransit = "In Transit";
    public const string Delayed = "Delayed";
    public const string Delivered = "Delivered";

    public static readonly string[] All = [AwaitingDispatch, InTransit, Delayed, Delivered];
}

public sealed record Shipment(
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
    decimal WeightKg);

public sealed record UpdateShipmentStatusRequest(string? Status);
