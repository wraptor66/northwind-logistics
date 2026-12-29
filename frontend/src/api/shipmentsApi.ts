import type { CarrierSummary, Shipment, ShipmentStatus } from "../types";

export async function fetchShipments(params?: { status?: string; search?: string }): Promise<Shipment[]> {
  const query = new URLSearchParams();
  if (params?.status) query.set("status", params.status);
  if (params?.search) query.set("search", params.search);
  const qs = query.toString();
  const response = await fetch("/api/shipments" + (qs ? "?" + qs : ""));
  if (!response.ok) {
    throw new Error("API unavailable");
  }
  return (await response.json()) as Shipment[];
}

export async function fetchShipmentById(id: string): Promise<Shipment> {
  const response = await fetch("/api/shipments/" + encodeURIComponent(id));
  if (!response.ok) {
    throw new Error("Shipment not found");
  }
  return (await response.json()) as Shipment;
}

export async function updateShipmentStatus(id: string, status: ShipmentStatus): Promise<Shipment> {
  const response = await fetch("/api/shipments/" + encodeURIComponent(id) + "/status", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) {
    throw new Error("Update failed");
  }
  return (await response.json()) as Shipment;
}

export async function fetchCarriers(): Promise<CarrierSummary[]> {
  const response = await fetch("/api/carriers");
  if (!response.ok) {
    throw new Error("Carriers unavailable");
  }
  return (await response.json()) as CarrierSummary[];
}
