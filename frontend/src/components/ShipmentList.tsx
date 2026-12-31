import type { Shipment } from "../types";
import StatusBadge from "./StatusBadge";

interface Props {
  shipments: Shipment[];
  onMarkDelivered?: (id: string) => void;
  onRowClick?: (shipment: Shipment) => void;
}

export default function ShipmentList({ shipments, onMarkDelivered, onRowClick }: Props) {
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
            <tr
              key={s.id}
              className={onRowClick ? "clickable-row" : undefined}
              onClick={onRowClick ? () => onRowClick(s) : undefined}
            >
              <td><strong>{s.id}</strong><small>{s.packages} packages · {s.weightKg} kg</small></td>
              <td>{s.customer}</td>
              <td>{s.origin}<small>to {s.destination}</small></td>
              <td>{s.carrier}<small>{s.driver ?? "Unassigned"}</small></td>
              <td>{s.priority}</td>
              <td>{s.estimatedDelivery}</td>
              <td><StatusBadge status={s.status} /></td>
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
