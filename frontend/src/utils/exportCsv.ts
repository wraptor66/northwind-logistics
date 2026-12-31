import type { Shipment } from "../types";

const HEADERS = ["ID", "Status", "Carrier", "Driver", "Origin", "Destination", "WeightKg", "EstimatedDelivery"];

function escapeCell(value: string): string {
  // Wrap in double-quotes if the value contains a comma, double-quote, CR, or LF (RFC 4180).
  if (value.includes(",") || value.includes('"') || value.includes("\n") || value.includes("\r")) {
    return '"' + value.replace(/"/g, '""') + '"';
  }
  return value;
}

export function buildCsvContent(shipments: Shipment[]): string {
  const rows: string[] = [HEADERS.join(",")];
  for (const s of shipments) {
    const row = [
      s.id,
      s.status,
      s.carrier,
      s.driver ?? "",
      s.origin,
      s.destination,
      s.weightKg.toFixed(2),
      s.estimatedDelivery,
    ]
      .map(escapeCell)
      .join(",");
    rows.push(row);
  }
  return rows.join("\r\n");
}

export function exportShipmentsCsv(shipments: Shipment[]): void {
  if (shipments.length === 0) return;
  const csv = buildCsvContent(shipments);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "shipments.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
