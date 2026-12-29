export const statuses = ["Awaiting Dispatch", "In Transit", "Delayed", "Delivered"] as const;

export type ShipmentStatus = (typeof statuses)[number];

export interface Shipment {
  id: string;
  customer: string;
  origin: string;
  destination: string;
  carrier: string;
  driver: string | null;
  status: ShipmentStatus;
  priority: "Normal" | "High" | "Critical";
  estimatedDelivery: string;
  packages: number;
  weightKg: number;
}

export interface CarrierSummary {
  id: number;
  name: string;
  code: string;
  serviceRegion: string;
  contactEmail: string;
  onTimeRate: number;
  isActive: boolean;
  driverCount: number;
  shipmentCount: number;
}
