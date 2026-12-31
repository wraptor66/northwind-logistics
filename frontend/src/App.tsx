import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { fetchShipments, updateShipmentStatus } from "./api/shipmentsApi";
import AppShell from "./components/AppShell";
import FilterControls from "./components/FilterControls";
import ShipmentList from "./components/ShipmentList";
import SummaryCards from "./components/SummaryCards";
import { sampleShipments } from "./data/sampleShipments";
import AboutPage from "./pages/AboutPage";
import CarriersPage from "./pages/CarriersPage";
import type { Shipment, ShipmentStatus } from "./types";

function ShipmentDashboard() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchShipments();
      setShipments(data);
      setOffline(false);
    } catch {
      setShipments(sampleShipments);
      setOffline(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function markDelivered(id: string) {
    setError("");
    try {
      const updated = await updateShipmentStatus(id, "Delivered");
      setShipments((current) => current.map((s) => (s.id === id ? updated : s)));
    } catch {
      setError("Could not update shipment " + id + ". Please try again.");
    }
  }

  async function bulkStatusUpdate(ids: string[], status: ShipmentStatus) {
    const results = await Promise.allSettled(
      ids.map((id) => updateShipmentStatus(id, status)),
    );
    const bulkResults = results.map((result, i) => {
      if (result.status === "fulfilled") {
        const updated = result.value;
        setShipments((current) =>
          current.map((s) => (s.id === updated.id ? updated : s)),
        );
        return { id: ids[i], ok: true as const };
      } else {
        return { id: ids[i], ok: false as const, error: String(result.reason) };
      }
    });
    return bulkResults;
  }

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return shipments.filter((s) => {
      const matchesStatus = !status || s.status === status;
      const matchesSearch =
        !term ||
        [s.id, s.customer, s.origin, s.destination, s.carrier].some((value) =>
          value.toLowerCase().includes(term),
        );
      return matchesStatus && matchesSearch;
    });
  }, [shipments, search, status]);

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Shipment overview</h1>
          <p>Monitor dispatch activity and deliveries across the network.</p>
        </div>
        <button onClick={() => void load()} disabled={loading}>Refresh</button>
      </div>
      {offline && <div className="notice">The API is unavailable. Showing offline sample shipments.</div>}
      {error && <div className="notice error" role="alert">{error}</div>}
      {loading ? (
        <p>Loading shipments…</p>
      ) : (
        <>
          <SummaryCards shipments={shipments} />
          <section className="panel">
            <div className="toolbar">
              <h2>Shipments</h2>
              <FilterControls
                search={search}
                status={status}
                onSearchChange={setSearch}
                onStatusChange={setStatus}
              />
            </div>
            <ShipmentList
              shipments={visible}
              onMarkDelivered={offline ? undefined : (id) => void markDelivered(id)}
              onBulkStatusUpdate={offline ? undefined : (ids, status) => bulkStatusUpdate(ids, status)}
            />
          </section>
        </>
      )}
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<ShipmentDashboard />} />
        <Route path="/carriers" element={<CarriersPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
