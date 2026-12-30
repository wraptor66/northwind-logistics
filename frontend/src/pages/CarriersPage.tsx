import { useEffect, useMemo, useState } from "react";
import { fetchCarriers, updateCarrierAvailability, updateCarrierContact } from "../api/shipmentsApi";
import { sampleCarriers } from "../data/sampleShipments";
import type { CarrierSummary } from "../types";

type AvailabilityFilter = "All" | "Active" | "Inactive";

function validateEmail(email: string): string | null {
  if (!email.trim()) return "Email is required.";
  if (email.trim().length > 160) return "Email must be 160 characters or fewer.";
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email.trim())) return "Please enter a valid email address.";
  return null;
}

interface EditContactRowProps {
  carrier: CarrierSummary;
  offline: boolean;
  onSaved: (updated: CarrierSummary) => void;
  onAvailabilityChanged: (updated: CarrierSummary) => void;
}

function CarrierRow({ carrier, offline, onSaved, onAvailabilityChanged }: EditContactRowProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(carrier.contactEmail);
  const [fieldError, setFieldError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [toggleError, setToggleError] = useState("");

  function openEdit() {
    setDraft(carrier.contactEmail);
    setFieldError("");
    setSaveError("");
    setEditing(true);
  }

  function cancelEdit() {
    setEditing(false);
    setFieldError("");
    setSaveError("");
  }

  async function handleSave() {
    const err = validateEmail(draft);
    if (err) {
      setFieldError(err);
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      const updated = await updateCarrierContact(carrier.id, draft.trim());
      setEditing(false);
      onSaved(updated);
    } catch (e: unknown) {
      setSaveError(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleAvailability() {
    const action = carrier.isActive ? "pause" : "restore";
    const confirmed = window.confirm(
      carrier.isActive
        ? `Pause service for ${carrier.name}? The carrier will be marked Inactive.`
        : `Restore service for ${carrier.name}? The carrier will be marked Active.`,
    );
    if (!confirmed) return;
    setToggling(true);
    setToggleError("");
    try {
      const updated = await updateCarrierAvailability(carrier.id, !carrier.isActive);
      onAvailabilityChanged(updated);
    } catch (e: unknown) {
      setToggleError(
        e instanceof Error ? e.message : `Failed to ${action} service.`,
      );
    } finally {
      setToggling(false);
    }
  }

  return (
    <tr>
      <td><strong>{carrier.name}</strong></td>
      <td>{carrier.code}</td>
      <td>{carrier.serviceRegion}</td>
      <td>{carrier.onTimeRate.toFixed(1)}%</td>
      <td>{carrier.driverCount}</td>
      <td>{carrier.shipmentCount}</td>
      <td>
        <span
          className={`badge ${carrier.isActive ? "delivered" : "delayed"}`}
          aria-label={carrier.isActive ? "Active" : "Inactive"}
        >
          {carrier.isActive ? "Active" : "Inactive"}
        </span>
        {toggleError && (
          <div className="notice error" role="alert" style={{ marginTop: 4, fontSize: 12 }}>
            {toggleError}
          </div>
        )}
      </td>
      <td>
        {editing ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <input
                aria-label={`Edit contact email for ${carrier.name}`}
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  setFieldError("");
                }}
                style={{ minWidth: 0, width: 220 }}
                disabled={saving}
              />
              <button onClick={() => void handleSave()} disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </button>
              <button className="secondary" onClick={cancelEdit} disabled={saving}>
                Cancel
              </button>
            </div>
            {fieldError && (
              <div className="notice error" role="alert" style={{ fontSize: 12 }}>
                {fieldError}
              </div>
            )}
            {saveError && (
              <div className="notice error" role="alert" style={{ fontSize: 12 }}>
                {saveError}
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span>{carrier.contactEmail}</span>
            <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
              <button
                className="secondary"
                onClick={openEdit}
                disabled={offline}
                aria-label={`Edit contact for ${carrier.name}`}
              >
                Edit contact
              </button>
              <button
                className="secondary"
                onClick={() => void handleToggleAvailability()}
                disabled={offline || toggling}
                aria-label={carrier.isActive ? `Pause service for ${carrier.name}` : `Restore service for ${carrier.name}`}
              >
                {carrier.isActive ? "Pause service" : "Restore service"}
              </button>
            </div>
          </div>
        )}
      </td>
    </tr>
  );
}

export default function CarriersPage() {
  const [carriers, setCarriers] = useState<CarrierSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>("All");

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const data = await fetchCarriers();
        if (active) {
          setCarriers(data);
          setOffline(false);
        }
      } catch {
        if (active) {
          setCarriers(sampleCarriers);
          setOffline(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  function handleSaved(updated: CarrierSummary) {
    setCarriers((current) =>
      current.map((c) => (c.id === updated.id ? updated : c)),
    );
  }

  const visible = useMemo(() => {
    if (availabilityFilter === "All") return carriers;
    const want = availabilityFilter === "Active";
    return carriers.filter((c) => c.isActive === want);
  }, [carriers, availabilityFilter]);

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Carrier network</h1>
          <p>Active regional freight partners, fleet coverage, and on-time performance.</p>
        </div>
        <div className="filters">
          <select
            aria-label="Filter by availability"
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value as AvailabilityFilter)}
          >
            <option value="All">All</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>
      {offline && (
        <div className="notice">
          The API is unavailable. Showing offline sample carriers.
        </div>
      )}
      {loading ? (
        <p>Loading carriers…</p>
      ) : (
        <section className="panel" style={{ marginTop: 24 }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Carrier</th>
                  <th>Code</th>
                  <th>Region</th>
                  <th>On-Time Rate</th>
                  <th>Drivers</th>
                  <th>Shipments</th>
                  <th>Availability</th>
                  <th>Dispatch Contact</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((c) => (
                  <CarrierRow
                    key={c.id}
                    carrier={c}
                    offline={offline}
                    onSaved={handleSaved}
                    onAvailabilityChanged={handleSaved}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
