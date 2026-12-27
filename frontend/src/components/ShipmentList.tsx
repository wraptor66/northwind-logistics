import type { Shipment, ShipmentStatus } from "../types";

interface Props {
  shipments: Shipment[];
  onMarkDelivered?: (id: string) => void;
}

function statusClass(status: ShipmentStatus): string {
  return status.toLowerCase().replace(/\s+/g, "-");
}

export default function ShipmentList({ shipments, onMarkDelivered }: Props) {
  if (shipments.length === 0) {
    return <p className="empty">No shipments match your filters.</p>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Shipment</th>
            <th>Customer</th>
            <th>Route</th>
            <th>Carrier / Driver</th>
            <th>Priority</th>
            <th>ETA</th>
            <th>Status</th>
            <th><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {shipments.map((s) => (
            <tr key={s.id}>
              <td><strong>{s.id}</strong><small>{s.packages} packages · {s.weightKg} kg</small></td>
              <td>{s.customer}</td>
              <td>{s.origin}<small>to {s.destination}</small></td>
              <td>{s.carrier}<small>{s.driver ?? "Unassigned"}</small></td>
              <td>{s.priority}</td>
              <td>{s.estimatedDelivery}</td>
              <td><span className={"badge " + statusClass(s.status)}>{s.status}</span></td>
              <td>
                {onMarkDelivered && s.status !== "Delivered" && (
                  <button className="secondary" onClick={() => onMarkDelivered(s.id)}>Mark delivered</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
