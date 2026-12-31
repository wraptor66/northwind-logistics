import { useEffect, useState } from "react";
import { fetchShipmentById } from "../api/shipmentsApi";
import type { Shipment } from "../types";
import StatusBadge from "./StatusBadge";

interface Props {
  /** The shipment row that was clicked (used as seed / offline fallback). */
  shipment: Shipment;
  /** When true, skip the API fetch and use the seed data directly. */
  offline: boolean;
  onClose: () => void;
}

export default function ShipmentDrawer({ shipment, offline, onClose }: Props) {
  const [detail, setDetail] = useState<Shipment>(shipment);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (offline) {
      setDetail(shipment);
      return;
    }
    let active = true;
    setLoadError("");
    void fetchShipmentById(shipment.id)
      .then((data) => {
        if (active) setDetail(data);
      })
      .catch(() => {
        if (active) setLoadError("Could not load shipment detail.");
      });
    return () => {
      active = false;
    };
  }, [shipment, offline]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <>
      <div
        className="drawer-backdrop"
        aria-hidden="true"
        onClick={onClose}
        data-testid="drawer-backdrop"
      />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={`Shipment ${detail.id} detail`}>
        <div className="drawer-header">
          <h2>{detail.id}</h2>
          <button className="drawer-close" aria-label="Close drawer" onClick={onClose}>✕</button>
        </div>

        {loadError && <p className="drawer-error">{loadError}</p>}

        <div className="drawer-fields">
          <div className="drawer-field">
            <label>Status</label>
            <span><StatusBadge status={detail.status} /></span>
          </div>
          <div className="drawer-field">
            <label>Carrier</label>
            <span>{detail.carrier}</span>
          </div>
          <div className="drawer-field">
            <label>Driver</label>
            <span>{detail.driver ?? "Unassigned"}</span>
          </div>
          <div className="drawer-field">
            <label>Origin</label>
            <span>{detail.origin}</span>
          </div>
          <div className="drawer-field">
            <label>Destination</label>
            <span>{detail.destination}</span>
          </div>
          <div className="drawer-field">
            <label>Weight</label>
            <span>{detail.weightKg} kg</span>
          </div>
          <div className="drawer-field">
            <label>Estimated delivery</label>
            <span>{detail.estimatedDelivery}</span>
          </div>
        </div>
      </aside>
    </>
  );
}
