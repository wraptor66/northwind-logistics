using Microsoft.EntityFrameworkCore;
using NorthwindLogistics.Api.Models;

namespace NorthwindLogistics.Api.Data;

public sealed class NorthwindDbContext(DbContextOptions<NorthwindDbContext> options) : DbContext(options)
{
    public DbSet<Carrier> Carriers => Set<Carrier>();
    public DbSet<Driver> Drivers => Set<Driver>();
    public DbSet<Shipment> Shipments => Set<Shipment>();
    public DbSet<ShipmentException> ShipmentExceptions => Set<ShipmentException>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Carrier>(entity =>
        {
            entity.HasKey(c => c.Id);
            entity.Property(c => c.Name).IsRequired().HasMaxLength(120);
            entity.Property(c => c.Code).IsRequired().HasMaxLength(16);
            entity.Property(c => c.ServiceRegion).IsRequired().HasMaxLength(80);
            entity.Property(c => c.ContactEmail).IsRequired().HasMaxLength(160);
            entity.Property(c => c.OnTimeRate).HasPrecision(5, 2);
            entity.HasIndex(c => c.Code).IsUnique();
        });

        modelBuilder.Entity<Driver>(entity =>
        {
            entity.HasKey(d => d.Id);
            entity.Property(d => d.FullName).IsRequired().HasMaxLength(120);
            entity.Property(d => d.LicenseNumber).IsRequired().HasMaxLength(40);
            entity.Property(d => d.Phone).IsRequired().HasMaxLength(32);
            entity.Property(d => d.Status).IsRequired().HasMaxLength(32);
            entity.HasOne(d => d.Carrier)
                  .WithMany(c => c.Drivers)
                  .HasForeignKey(d => d.CarrierId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Shipment>(entity =>
        {
            entity.HasKey(s => s.Id);
            entity.Property(s => s.Id).HasMaxLength(32);
            entity.Property(s => s.Customer).IsRequired().HasMaxLength(140);
            entity.Property(s => s.Origin).IsRequired().HasMaxLength(120);
            entity.Property(s => s.Destination).IsRequired().HasMaxLength(120);
            entity.Property(s => s.Status).IsRequired().HasMaxLength(32);
            entity.Property(s => s.Priority).IsRequired().HasMaxLength(24);
            entity.Property(s => s.WeightKg).HasPrecision(10, 2);
            entity.HasOne(s => s.Carrier)
                  .WithMany(c => c.Shipments)
                  .HasForeignKey(s => s.CarrierId)
                  .OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(s => s.Driver)
                  .WithMany(d => d.Shipments)
                  .HasForeignKey(s => s.DriverId)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<ShipmentException>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.ShipmentId).IsRequired().HasMaxLength(32);
            entity.Property(e => e.Code).IsRequired().HasMaxLength(40);
            entity.Property(e => e.Severity).IsRequired().HasMaxLength(24);
            entity.Property(e => e.Description).IsRequired().HasMaxLength(500);
            entity.HasOne(e => e.Shipment)
                  .WithMany(s => s.Exceptions)
                  .HasForeignKey(e => e.ShipmentId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
