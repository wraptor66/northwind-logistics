import { statuses, type Shipment } from "../types";

export default function SummaryCards({ shipments }: { shipments: Shipment[] }) {
  return (
    <section className="cards" aria-label="Shipment summary">
      <div className="card"><span>Total shipments</span><strong>{shipments.length}</strong></div>
      {statuses.map((status) => (
        <div className="card" key={status}>
          <span>{status}</span>
          <strong>{shipments.filter((s) => s.status === status).length}</strong>
        </div>
      ))}
    </section>
  );
}
