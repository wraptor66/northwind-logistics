import type { Shipment } from "../types";

function day(offset: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export const sampleShipments: Shipment[] = [
  { id: "NWL-1001", customer: "Contoso Retail", origin: "Phoenix, AZ", destination: "Denver, CO", carrier: "Desert Freight", driver: "Maria Lopez", status: "In Transit", priority: "High", estimatedDelivery: day(1), packages: 24, weightKg: 820 },
  { id: "NWL-1002", customer: "Fabrikam Foods", origin: "Dallas, TX", destination: "Chicago, IL", carrier: "Central Haul", driver: "James Carter", status: "Delayed", priority: "Critical", estimatedDelivery: day(-1), packages: 40, weightKg: 1450 },
  { id: "NWL-1003", customer: "Adventure Works", origin: "Seattle, WA", destination: "Portland, OR", carrier: "Pacific Line", driver: null, status: "Awaiting Dispatch", priority: "Normal", estimatedDelivery: day(2), packages: 12, weightKg: 310 },
  { id: "NWL-1004", customer: "Tailspin Toys", origin: "Atlanta, GA", destination: "Miami, FL", carrier: "Southern Route", driver: "Aisha Patel", status: "Delivered", priority: "Normal", estimatedDelivery: day(0), packages: 18, weightKg: 460 },
  { id: "NWL-1005", customer: "Wide World Importers", origin: "Los Angeles, CA", destination: "Las Vegas, NV", carrier: "Desert Freight", driver: "Daniel Kim", status: "In Transit", priority: "Normal", estimatedDelivery: day(1), packages: 32, weightKg: 980 },
  { id: "NWL-1006", customer: "Alpine Ski House", origin: "Salt Lake City, UT", destination: "Boise, ID", carrier: "Mountain Express", driver: null, status: "Awaiting Dispatch", priority: "High", estimatedDelivery: day(2), packages: 8, weightKg: 175 },
  { id: "NWL-1007", customer: "Litware Medical", origin: "Boston, MA", destination: "New York, NY", carrier: "Northeast Courier", driver: "Sofia Reed", status: "Delayed", priority: "High", estimatedDelivery: day(0), packages: 6, weightKg: 95 },
  { id: "NWL-1008", customer: "Proseware", origin: "Columbus, OH", destination: "Detroit, MI", carrier: "Central Haul", driver: "Owen Brooks", status: "Delivered", priority: "Normal", estimatedDelivery: day(-1), packages: 15, weightKg: 540 },
];
