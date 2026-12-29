using NorthwindLogistics.Api.Models;

namespace NorthwindLogistics.Api.Data;

public static class DbInitializer
{
    public static void Initialize(NorthwindDbContext db)
    {
        db.Database.EnsureCreated();

        if (db.Carriers.Any())
        {
            return;
        }

        var carriers = new[]
        {
            new Carrier { Id = 1, Name = "Desert Freight", Code = "DFRT", ServiceRegion = "Southwest", ContactEmail = "dispatch@desertfreight.example", OnTimeRate = 96.4m, IsActive = true },
            new Carrier { Id = 2, Name = "Central Haul", Code = "CHUL", ServiceRegion = "Midwest", ContactEmail = "ops@centralhaul.example", OnTimeRate = 93.8m, IsActive = true },
            new Carrier { Id = 3, Name = "Pacific Line", Code = "PLIN", ServiceRegion = "Pacific Northwest", ContactEmail = "routing@pacificline.example", OnTimeRate = 95.1m, IsActive = true },
            new Carrier { Id = 4, Name = "Southern Route", Code = "SRTE", ServiceRegion = "Southeast", ContactEmail = "support@southernroute.example", OnTimeRate = 97.2m, IsActive = true },
            new Carrier { Id = 5, Name = "Mountain Express", Code = "MEXP", ServiceRegion = "Mountain West", ContactEmail = "dispatch@mountainexpress.example", OnTimeRate = 94.6m, IsActive = true },
            new Carrier { Id = 6, Name = "Northeast Courier", Code = "NCOU", ServiceRegion = "Northeast", ContactEmail = "desk@northeastcourier.example", OnTimeRate = 92.9m, IsActive = true }
        };
        db.Carriers.AddRange(carriers);

        var drivers = new[]
        {
            new Driver { Id = 1, FullName = "Maria Lopez", LicenseNumber = "AZ-CDL-88412", Phone = "602-555-0141", Status = "On Route", CarrierId = 1 },
            new Driver { Id = 2, FullName = "James Carter", LicenseNumber = "TX-CDL-44109", Phone = "214-555-0192", Status = "On Route", CarrierId = 2 },
            new Driver { Id = 3, FullName = "Aisha Patel", LicenseNumber = "GA-CDL-77230", Phone = "404-555-0184", Status = "Available", CarrierId = 4 },
            new Driver { Id = 4, FullName = "Daniel Kim", LicenseNumber = "CA-CDL-55901", Phone = "213-555-0167", Status = "On Route", CarrierId = 1 },
            new Driver { Id = 5, FullName = "Sofia Reed", LicenseNumber = "MA-CDL-30814", Phone = "617-555-0123", Status = "On Route", CarrierId = 6 },
            new Driver { Id = 6, FullName = "Owen Brooks", LicenseNumber = "OH-CDL-61290", Phone = "614-555-0178", Status = "Available", CarrierId = 2 },
            new Driver { Id = 7, FullName = "Carlos Mendez", LicenseNumber = "TX-CDL-90211", Phone = "713-555-0155", Status = "On Route", CarrierId = 4 },
            new Driver { Id = 8, FullName = "Elena Novak", LicenseNumber = "OR-CDL-21944", Phone = "503-555-0136", Status = "On Route", CarrierId = 3 },
            new Driver { Id = 9, FullName = "Marcus Bell", LicenseNumber = "MN-CDL-78451", Phone = "612-555-0119", Status = "Available", CarrierId = 2 },
            new Driver { Id = 10, FullName = "Priya Nair", LicenseNumber = "NJ-CDL-51328", Phone = "973-555-0148", Status = "Available", CarrierId = 6 }
        };
        db.Drivers.AddRange(drivers);

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var nowUtc = DateTime.UtcNow;

        var shipments = new[]
        {
            new Shipment { Id = "NWL-1001", Customer = "Contoso Retail", Origin = "Phoenix, AZ", Destination = "Denver, CO", CarrierId = 1, DriverId = 1, Status = ShipmentStatuses.InTransit, Priority = "High", EstimatedDelivery = today.AddDays(1), Packages = 24, WeightKg = 820m },
            new Shipment { Id = "NWL-1002", Customer = "Fabrikam Foods", Origin = "Dallas, TX", Destination = "Chicago, IL", CarrierId = 2, DriverId = 2, Status = ShipmentStatuses.Delayed, Priority = "Critical", EstimatedDelivery = today.AddDays(-1), Packages = 40, WeightKg = 1450m },
            new Shipment { Id = "NWL-1003", Customer = "Adventure Works", Origin = "Seattle, WA", Destination = "Portland, OR", CarrierId = 3, DriverId = null, Status = ShipmentStatuses.AwaitingDispatch, Priority = "Normal", EstimatedDelivery = today.AddDays(2), Packages = 12, WeightKg = 310m },
            new Shipment { Id = "NWL-1004", Customer = "Tailspin Toys", Origin = "Atlanta, GA", Destination = "Miami, FL", CarrierId = 4, DriverId = 3, Status = ShipmentStatuses.Delivered, Priority = "Normal", EstimatedDelivery = today, Packages = 18, WeightKg = 460m },
            new Shipment { Id = "NWL-1005", Customer = "Wide World Importers", Origin = "Los Angeles, CA", Destination = "Las Vegas, NV", CarrierId = 1, DriverId = 4, Status = ShipmentStatuses.InTransit, Priority = "Normal", EstimatedDelivery = today.AddDays(1), Packages = 32, WeightKg = 980m },
            new Shipment { Id = "NWL-1006", Customer = "Alpine Ski House", Origin = "Salt Lake City, UT", Destination = "Boise, ID", CarrierId = 5, DriverId = null, Status = ShipmentStatuses.AwaitingDispatch, Priority = "High", EstimatedDelivery = today.AddDays(2), Packages = 8, WeightKg = 175m },
            new Shipment { Id = "NWL-1007", Customer = "Litware Medical", Origin = "Boston, MA", Destination = "New York, NY", CarrierId = 6, DriverId = 5, Status = ShipmentStatuses.Delayed, Priority = "High", EstimatedDelivery = today, Packages = 6, WeightKg = 95m },
            new Shipment { Id = "NWL-1008", Customer = "Proseware", Origin = "Columbus, OH", Destination = "Detroit, MI", CarrierId = 2, DriverId = 6, Status = ShipmentStatuses.Delivered, Priority = "Normal", EstimatedDelivery = today.AddDays(-1), Packages = 15, WeightKg = 540m },
            new Shipment { Id = "NWL-2041", Customer = "Northwind Traders", Origin = "Houston, TX", Destination = "Memphis, TN", CarrierId = 4, DriverId = 7, Status = ShipmentStatuses.InTransit, Priority = "High", EstimatedDelivery = today.AddDays(1), Packages = 28, WeightKg = 1120m },
            new Shipment { Id = "NWL-2098", Customer = "Coho Winery", Origin = "Portland, OR", Destination = "San Francisco, CA", CarrierId = 3, DriverId = 8, Status = ShipmentStatuses.Delayed, Priority = "Critical", EstimatedDelivery = today.AddDays(-1), Packages = 16, WeightKg = 640m },
            new Shipment { Id = "NWL-2104", Customer = "Datum Industrial", Origin = "Minneapolis, MN", Destination = "Kansas City, MO", CarrierId = 2, DriverId = 9, Status = ShipmentStatuses.AwaitingDispatch, Priority = "Normal", EstimatedDelivery = today.AddDays(3), Packages = 22, WeightKg = 890m },
            new Shipment { Id = "NWL-2119", Customer = "Lucerne Publishing", Origin = "Newark, NJ", Destination = "Washington, DC", CarrierId = 6, DriverId = 10, Status = ShipmentStatuses.Delivered, Priority = "Normal", EstimatedDelivery = today.AddDays(-2), Packages = 10, WeightKg = 215m }
        };
        db.Shipments.AddRange(shipments);

        var exceptions = new[]
        {
            new ShipmentException { Id = 1, ShipmentId = "NWL-1002", Code = "WX-DELAY", Severity = "Critical", Description = "Winter storm advisory along I-55 corridor south of Bloomington.", ReportedAtUtc = nowUtc.AddHours(-14), Resolved = false },
            new ShipmentException { Id = 2, ShipmentId = "NWL-1007", Code = "COLD-CHAIN", Severity = "High", Description = "Temperature telemetry sensor re-calibration required at Hartford hub.", ReportedAtUtc = nowUtc.AddHours(-6), Resolved = false },
            new ShipmentException { Id = 3, ShipmentId = "NWL-2098", Code = "MECH-ISSUE", Severity = "Critical", Description = "Trailer axle inspection hold at Redding weigh station.", ReportedAtUtc = nowUtc.AddHours(-9), Resolved = false },
            new ShipmentException { Id = 4, ShipmentId = "NWL-1004", Code = "DOCK-CONGESTION", Severity = "Low", Description = "Receiving dock delay cleared after 45 minutes.", ReportedAtUtc = nowUtc.AddHours(-26), Resolved = true }
        };
        db.ShipmentExceptions.AddRange(exceptions);

        db.SaveChanges();
    }
}
