using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using NorthwindLogistics.Api.Controllers;
using NorthwindLogistics.Api.Data;
using NorthwindLogistics.Api.Models;
using Xunit;

namespace NorthwindLogistics.Api.Tests;

public sealed class ShipmentsControllerTests : IDisposable
{
    private readonly SqliteConnection _connection;
    private readonly NorthwindDbContext _db;
    private readonly ShipmentsController _controller;

    public ShipmentsControllerTests()
    {
        _connection = new SqliteConnection("DataSource=:memory:");
        _connection.Open();

        var options = new DbContextOptionsBuilder<NorthwindDbContext>()
            .UseSqlite(_connection)
            .Options;

        _db = new NorthwindDbContext(options);
        DbInitializer.Initialize(_db);
        _controller = new ShipmentsController(_db);
    }

    [Fact]
    public async Task GetAll_ReturnsSeededShipments()
    {
        var actionResult = await _controller.GetAll(null, null);
        var ok = Assert.IsType<OkObjectResult>(actionResult.Result);
        var shipments = Assert.IsAssignableFrom<IEnumerable<ShipmentDto>>(ok.Value).ToList();

        Assert.True(shipments.Count >= 10);
        Assert.Contains(shipments, s => s.Id == "NWL-1002" && s.Status == ShipmentStatuses.Delayed);
        Assert.Contains(shipments, s => s.Id == "NWL-1003" && s.Status == ShipmentStatuses.AwaitingDispatch);
        Assert.Contains(shipments, s => s.Id == "NWL-1007");
        Assert.Contains(shipments, s => s.Id == "NWL-2041");
        Assert.Contains(shipments, s => s.Id == "NWL-2098");
    }

    [Fact]
    public async Task GetAll_FiltersByStatusAndSearch()
    {
        var actionResult = await _controller.GetAll("Delayed", "Fabrikam");
        var ok = Assert.IsType<OkObjectResult>(actionResult.Result);
        var shipments = Assert.IsAssignableFrom<IEnumerable<ShipmentDto>>(ok.Value).ToList();

        var item = Assert.Single(shipments);
        Assert.Equal("NWL-1002", item.Id);
    }

    [Fact]
    public async Task GetById_ReturnsShipment_WhenFound()
    {
        var actionResult = await _controller.GetById("NWL-2041");
        var ok = Assert.IsType<OkObjectResult>(actionResult.Result);
        var dto = Assert.IsType<ShipmentDto>(ok.Value);

        Assert.Equal("NWL-2041", dto.Id);
        Assert.Equal("Northwind Traders", dto.Customer);
        Assert.Equal("Southern Route", dto.Carrier);
    }

    [Fact]
    public async Task GetById_ReturnsNotFound_WhenMissing()
    {
        var actionResult = await _controller.GetById("NWL-9999");
        Assert.IsType<NotFoundResult>(actionResult.Result);
    }

    [Fact]
    public async Task UpdateStatus_PersistsValidStatusChange()
    {
        var actionResult = await _controller.UpdateStatus("NWL-1003", new UpdateShipmentStatusRequest("In Transit"));
        var ok = Assert.IsType<OkObjectResult>(actionResult.Result);
        var dto = Assert.IsType<ShipmentDto>(ok.Value);

        Assert.Equal("In Transit", dto.Status);

        var persisted = await _db.Shipments.FindAsync("NWL-1003");
        Assert.NotNull(persisted);
        Assert.Equal("In Transit", persisted!.Status);
    }

    [Fact]
    public async Task UpdateStatus_ReturnsBadRequest_ForUnknownStatus()
    {
        var actionResult = await _controller.UpdateStatus("NWL-1003", new UpdateShipmentStatusRequest("Lost"));
        Assert.IsType<BadRequestObjectResult>(actionResult.Result);
    }

    [Fact]
    public async Task UpdateStatus_ReturnsNotFound_WhenShipmentMissing()
    {
        var actionResult = await _controller.UpdateStatus("NWL-9999", new UpdateShipmentStatusRequest("Delivered"));
        Assert.IsType<NotFoundResult>(actionResult.Result);
    }

    public void Dispose()
    {
        _db.Dispose();
        _connection.Dispose();
    }
}
