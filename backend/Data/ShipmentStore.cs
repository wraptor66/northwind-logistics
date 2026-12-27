using NorthwindLogistics.Api.Models;

namespace NorthwindLogistics.Api.Data;

public sealed class ShipmentStore
{
    private readonly object _gate = new();
    private readonly List<Shipment> _shipments;

    public ShipmentStore()
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        _shipments =
        [
            new("NWL-1001", "Contoso Retail", "Phoenix, AZ", "Denver, CO", "Desert Freight", "Maria Lopez", "In Transit", "High", today.AddDays(1), 24, 820m),
            new("NWL-1002", "Fabrikam Foods", "Dallas, TX", "Chicago, IL", "Central Haul", "James Carter", "Delayed", "Critical", today.AddDays(-1), 40, 1450m),
            new("NWL-1003", "Adventure Works", "Seattle, WA", "Portland, OR", "Pacific Line", null, "Awaiting Dispatch", "Normal", today.AddDays(2), 12, 310m),
            new("NWL-1004", "Tailspin Toys", "Atlanta, GA", "Miami, FL", "Southern Route", "Aisha Patel", "Delivered", "Normal", today.AddDays(0), 18, 460m),
            new("NWL-1005", "Wide World Importers", "Los Angeles, CA", "Las Vegas, NV", "Desert Freight", "Daniel Kim", "In Transit", "Normal", today.AddDays(1), 32, 980m),
            new("NWL-1006", "Alpine Ski House", "Salt Lake City, UT", "Boise, ID", "Mountain Express", null, "Awaiting Dispatch", "High", today.AddDays(2), 8, 175m),
            new("NWL-1007", "Litware Medical", "Boston, MA", "New York, NY", "Northeast Courier", "Sofia Reed", "Delayed", "High", today.AddDays(0), 6, 95m),
            new("NWL-1008", "Proseware", "Columbus, OH", "Detroit, MI", "Central Haul", "Owen Brooks", "Delivered", "Normal", today.AddDays(-1), 15, 540m)
        ];
    }

    public IReadOnlyList<Shipment> GetAll()
    {
        lock (_gate)
        {
            return _shipments.ToArray();
        }
    }

    public Shipment? Get(string id)
    {
        lock (_gate)
        {
            return _shipments.FirstOrDefault(s => string.Equals(s.Id, id, StringComparison.OrdinalIgnoreCase));
        }
    }

    public Shipment? UpdateStatus(string id, string status)
    {
        lock (_gate)
        {
            var index = _shipments.FindIndex(s => string.Equals(s.Id, id, StringComparison.OrdinalIgnoreCase));
            if (index < 0) return null;
            var updated = _shipments[index] with { Status = status };
            _shipments[index] = updated;
            return updated;
        }
    }
}
