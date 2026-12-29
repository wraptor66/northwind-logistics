namespace NorthwindLogistics.Api.Models;

public sealed class Driver
{
    public int Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string LicenseNumber { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Status { get; set; } = "Available";
    public int CarrierId { get; set; }

    public Carrier? Carrier { get; set; }
    public ICollection<Shipment> Shipments { get; set; } = new List<Shipment>();
}
