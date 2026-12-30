using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using NorthwindLogistics.Api.Controllers;
using NorthwindLogistics.Api.Data;
using NorthwindLogistics.Api.Models;
using Xunit;

namespace NorthwindLogistics.Api.Tests;

public sealed class CarriersControllerTests : IDisposable
{
    private readonly SqliteConnection _connection;
    private readonly NorthwindDbContext _db;
    private readonly CarriersController _controller;

    public CarriersControllerTests()
    {
        _connection = new SqliteConnection("DataSource=:memory:");
        _connection.Open();

        var options = new DbContextOptionsBuilder<NorthwindDbContext>()
            .UseSqlite(_connection)
            .Options;

        _db = new NorthwindDbContext(options);
        DbInitializer.Initialize(_db);
        _controller = new CarriersController(_db);
    }

    // ── GET /api/carriers ──────────────────────────────────────────────────────

    [Fact]
    public async Task GetAll_ReturnsAllSixCarriersOrderedByName()
    {
        var result = await _controller.GetAll();
        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var carriers = Assert.IsAssignableFrom<IEnumerable<CarrierSummaryDto>>(ok.Value).ToList();

        Assert.Equal(6, carriers.Count);
        Assert.Equal("Central Haul", carriers[0].Name);
        Assert.Equal("Desert Freight", carriers[1].Name);
    }

    [Fact]
    public async Task GetAll_IncludesIsActiveField()
    {
        var result = await _controller.GetAll();
        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var carriers = Assert.IsAssignableFrom<IEnumerable<CarrierSummaryDto>>(ok.Value).ToList();

        Assert.All(carriers, c => Assert.True(c.IsActive));
    }

    // ── PATCH /api/carriers/{id}/contact ──────────────────────────────────────

    [Fact]
    public async Task UpdateContact_PersistsValidEmail()
    {
        var result = await _controller.UpdateContact(1, new UpdateContactRequest("new@desertfreight.example"));
        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var dto = Assert.IsType<CarrierSummaryDto>(ok.Value);

        Assert.Equal("new@desertfreight.example", dto.ContactEmail);

        var persisted = await _db.Carriers.FindAsync(1);
        Assert.NotNull(persisted);
        Assert.Equal("new@desertfreight.example", persisted!.ContactEmail);
    }

    [Fact]
    public async Task UpdateContact_ReturnsBadRequest_ForBlankEmail()
    {
        var result = await _controller.UpdateContact(1, new UpdateContactRequest(""));
        Assert.IsType<BadRequestObjectResult>(result.Result);
    }

    [Fact]
    public async Task UpdateContact_ReturnsBadRequest_ForWhitespaceEmail()
    {
        var result = await _controller.UpdateContact(1, new UpdateContactRequest("   "));
        Assert.IsType<BadRequestObjectResult>(result.Result);
    }

    [Fact]
    public async Task UpdateContact_ReturnsBadRequest_ForNullEmail()
    {
        var result = await _controller.UpdateContact(1, new UpdateContactRequest(null));
        Assert.IsType<BadRequestObjectResult>(result.Result);
    }

    [Fact]
    public async Task UpdateContact_ReturnsBadRequest_ForMalformedEmail()
    {
        var result = await _controller.UpdateContact(1, new UpdateContactRequest("not-an-email"));
        Assert.IsType<BadRequestObjectResult>(result.Result);
    }

    [Fact]
    public async Task UpdateContact_ReturnsBadRequest_ForEmailMissingDomain()
    {
        var result = await _controller.UpdateContact(1, new UpdateContactRequest("user@"));
        Assert.IsType<BadRequestObjectResult>(result.Result);
    }

    [Fact]
    public async Task UpdateContact_ReturnsBadRequest_ForEmailTooLong()
    {
        var longLocal = new string('a', 150);
        var tooLong = $"{longLocal}@example.com"; // > 160 chars
        var result = await _controller.UpdateContact(1, new UpdateContactRequest(tooLong));
        Assert.IsType<BadRequestObjectResult>(result.Result);
    }

    [Fact]
    public async Task UpdateContact_ReturnsNotFound_ForUnknownCarrier()
    {
        var result = await _controller.UpdateContact(9999, new UpdateContactRequest("test@example.com"));
        Assert.IsType<NotFoundResult>(result.Result);
    }

    [Fact]
    public async Task UpdateContact_DoesNotChangeStoredEmail_WhenValidationFails()
    {
        var original = (await _db.Carriers.FindAsync(1))!.ContactEmail;

        await _controller.UpdateContact(1, new UpdateContactRequest("bad-email"));

        var after = (await _db.Carriers.FindAsync(1))!.ContactEmail;
        Assert.Equal(original, after);
    }

    [Fact]
    public async Task UpdateContact_ReturnsCorrectDriverAndShipmentCounts()
    {
        var result = await _controller.UpdateContact(1, new UpdateContactRequest("updated@desertfreight.example"));
        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var dto = Assert.IsType<CarrierSummaryDto>(ok.Value);

        // Desert Freight (Id=1) has drivers 1 and 4, and shipments NWL-1001 and NWL-1005
        Assert.Equal(2, dto.DriverCount);
        Assert.Equal(2, dto.ShipmentCount);
    }

    [Fact]
    public async Task UpdateContact_DoesNotModifyShipments()
    {
        var shipmentsBefore = await _db.Shipments
            .Where(s => s.CarrierId == 1)
            .Select(s => new { s.Id, s.Status, s.CarrierId })
            .ToListAsync();

        await _controller.UpdateContact(1, new UpdateContactRequest("changed@desertfreight.example"));

        var shipmentsAfter = await _db.Shipments
            .Where(s => s.CarrierId == 1)
            .Select(s => new { s.Id, s.Status, s.CarrierId })
            .ToListAsync();

        Assert.Equal(shipmentsBefore.Count, shipmentsAfter.Count);
        foreach (var before in shipmentsBefore)
        {
            var after = shipmentsAfter.Single(s => s.Id == before.Id);
            Assert.Equal(before.Status, after.Status);
            Assert.Equal(before.CarrierId, after.CarrierId);
        }
    }

    // ── PATCH /api/carriers/{id}/availability ─────────────────────────────────

    [Fact]
    public async Task UpdateAvailability_PausesActiveCarrier()
    {
        var result = await _controller.UpdateAvailability(1, new UpdateAvailabilityRequest(false));
        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var dto = Assert.IsType<CarrierSummaryDto>(ok.Value);

        Assert.False(dto.IsActive);

        var persisted = await _db.Carriers.FindAsync(1);
        Assert.NotNull(persisted);
        Assert.False(persisted!.IsActive);
    }

    [Fact]
    public async Task UpdateAvailability_RestoresInactiveCarrier()
    {
        // First pause
        await _controller.UpdateAvailability(2, new UpdateAvailabilityRequest(false));

        // Then restore
        var result = await _controller.UpdateAvailability(2, new UpdateAvailabilityRequest(true));
        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var dto = Assert.IsType<CarrierSummaryDto>(ok.Value);

        Assert.True(dto.IsActive);

        var persisted = await _db.Carriers.FindAsync(2);
        Assert.NotNull(persisted);
        Assert.True(persisted!.IsActive);
    }

    [Fact]
    public async Task UpdateAvailability_ReturnsNotFound_ForUnknownCarrier()
    {
        var result = await _controller.UpdateAvailability(9999, new UpdateAvailabilityRequest(false));
        Assert.IsType<NotFoundResult>(result.Result);
    }

    [Fact]
    public async Task UpdateAvailability_DoesNotModifyShipments()
    {
        var shipmentsBefore = await _db.Shipments
            .Where(s => s.CarrierId == 1)
            .Select(s => new { s.Id, s.Status, s.CarrierId })
            .ToListAsync();

        await _controller.UpdateAvailability(1, new UpdateAvailabilityRequest(false));

        var shipmentsAfter = await _db.Shipments
            .Where(s => s.CarrierId == 1)
            .Select(s => new { s.Id, s.Status, s.CarrierId })
            .ToListAsync();

        Assert.Equal(shipmentsBefore.Count, shipmentsAfter.Count);
        foreach (var before in shipmentsBefore)
        {
            var after = shipmentsAfter.Single(s => s.Id == before.Id);
            Assert.Equal(before.Status, after.Status);
        }
    }

    [Fact]
    public async Task UpdateAvailability_DoesNotModifyDrivers()
    {
        var driversBefore = await _db.Drivers
            .Where(d => d.CarrierId == 1)
            .Select(d => new { d.Id, d.Status, d.CarrierId })
            .ToListAsync();

        await _controller.UpdateAvailability(1, new UpdateAvailabilityRequest(false));

        var driversAfter = await _db.Drivers
            .Where(d => d.CarrierId == 1)
            .Select(d => new { d.Id, d.Status, d.CarrierId })
            .ToListAsync();

        Assert.Equal(driversBefore.Count, driversAfter.Count);
        foreach (var before in driversBefore)
        {
            var after = driversAfter.Single(d => d.Id == before.Id);
            Assert.Equal(before.Status, after.Status);
            Assert.Equal(before.CarrierId, after.CarrierId);
        }
    }

    [Fact]
    public async Task UpdateAvailability_ReturnsCorrectDriverAndShipmentCounts()
    {
        var result = await _controller.UpdateAvailability(1, new UpdateAvailabilityRequest(false));
        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var dto = Assert.IsType<CarrierSummaryDto>(ok.Value);

        Assert.Equal(2, dto.DriverCount);
        Assert.Equal(2, dto.ShipmentCount);
    }

    public void Dispose()
    {
        _db.Dispose();
        _connection.Dispose();
    }
}
