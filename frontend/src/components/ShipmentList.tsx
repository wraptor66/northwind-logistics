import { useEffect, useState } from "react";
import { statuses, type Shipment, type ShipmentStatus } from "../types";
import StatusBadge from "./StatusBadge";

interface BulkResult {
  id: string;
  ok: boolean;
  error?: string;
}

interface Props {
  shipments: Shipment[];
  onMarkDelivered?: (id: string) => void;
  onBulkStatusUpdate?: (ids: string[], status: ShipmentStatus) => Promise<BulkResult[]>;
}

export default function ShipmentList({ shipments, onMarkDelivered, onBulkStatusUpdate }: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkStatus, setBulkStatus] = useState<ShipmentStatus>("In Transit");
  const [saving, setSaving] = useState(false);
  const [bulkResults, setBulkResults] = useState<BulkResult[] | null>(null);

  const allIds = shipments.map((s) => s.id);
  const visibleSelectedIds = allIds.filter((id) => selected.has(id));
  const allChecked = allIds.length > 0 && visibleSelectedIds.length === allIds.length;
  const someChecked = visibleSelectedIds.length > 0;

  useEffect(() => {
    const visible = new Set(shipments.map((s) => s.id));
    setSelected((prev) => {
      let stale = false;
      for (const id of prev) {
        if (!visible.has(id)) {
          stale = true;
          break;
        }
      }
      if (!stale) return prev;
      const next = new Set<string>();
      for (const id of prev) {
        if (visible.has(id)) next.add(id);
      }
      return next;
    });
  }, [shipments]);

  function toggleAll() {
    if (allChecked) {
      setSelected(new Set());
    } else {
      setSelected(new Set(allIds));
    }
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  async function handleBulkApply() {
    if (!onBulkStatusUpdate) return;
    const ids = allIds.filter((id) => selected.has(id));
    if (ids.length === 0) return;
    const confirmed = window.confirm(
      `Update ${ids.length} shipment${ids.length === 1 ? "" : "s"} to "${bulkStatus}"?`,
    );
    if (!confirmed) return;
    setSaving(true);
    setBulkResults(null);
    try {
      const results = await onBulkStatusUpdate(ids, bulkStatus);
      setBulkResults(results);
      setSelected(new Set());
    } finally {
      setSaving(false);
    }
  }

  const failures = bulkResults ? bulkResults.filter((r) => !r.ok) : [];
  const successCount = bulkResults ? bulkResults.filter((r) => r.ok).length : 0;

  if (shipments.length === 0 && !bulkResults) {
    return <p className="empty">No shipments match your filters.</p>;
  }

  return (
    <div>
      {bulkResults && (
        <div
          className={"notice" + (failures.length > 0 ? " error" : "")}
          role="status"
          aria-live="polite"
        >
          {failures.length === 0 ? (
            <span>{successCount} shipment{successCount === 1 ? "" : "s"} updated successfully.</span>
          ) : (
            <span>
              {successCount} updated, {failures.length} failed:{" "}
              {failures.map((f) => f.id).join(", ")}.
            </span>
          )}
        </div>
      )}

      {someChecked && onBulkStatusUpdate && (
        <div className="bulk-bar">
          <span>{visibleSelectedIds.length} selected</span>
          <select
            aria-label="Bulk status"
            value={bulkStatus}
            onChange={(e) => setBulkStatus(e.target.value as ShipmentStatus)}
            disabled={saving}
          >
            {statuses.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <button onClick={() => void handleBulkApply()} disabled={saving}>
            {saving ? "Applying…" : "Apply to selected"}
          </button>
          <button
            className="secondary"
            onClick={() => setSelected(new Set())}
            disabled={saving}
          >
            Clear selection
          </button>
        </div>
      )}

      {shipments.length === 0 ? (
        <p className="empty">No shipments match your filters.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    aria-label="Select all shipments"
                    checked={allChecked}
                    onChange={toggleAll}
                  />
                </th>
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
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`Select shipment ${s.id}`}
                      checked={selected.has(s.id)}
                      onChange={() => toggleOne(s.id)}
                    />
                  </td>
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
      )}
    </div>
  );
}
