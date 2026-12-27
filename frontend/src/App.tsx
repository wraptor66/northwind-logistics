import { useCallback, useEffect, useMemo, useState } from "react";
import ShipmentList from "./components/ShipmentList";
import SummaryCards from "./components/SummaryCards";
import { sampleShipments } from "./data/sampleShipments";
import { statuses, type Shipment } from "./types";

export default function App() {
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
      const response = await fetch("/api/shipments");
      if (!response.ok) throw new Error("API unavailable");
      setShipments((await response.json()) as Shipment[]);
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
      const response = await fetch("/api/shipments/" + encodeURIComponent(id) + "/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Delivered" }),
      });
      if (!response.ok) throw new Error("Update failed");
      const updated = (await response.json()) as Shipment;
      setShipments((current) => current.map((s) => (s.id === id ? updated : s)));
    } catch {
      setError("Could not update shipment " + id + ". Please try again.");
    }
  }

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return shipments.filter((s) => {
      const matchesStatus = !status || s.status === status;
      const matchesSearch = !term || [s.id, s.customer, s.origin, s.destination, s.carrier]
        .some((value) => value.toLowerCase().includes(term));
      return matchesStatus && matchesSearch;
    });
  }, [shipments, search, status]);

  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <div className="brand"><span className="logo">NW</span><div>Northwind Logistics<small>Operations Portal</small></div></div>
          <span className="demo">Demo environment</span>
        </div>
      </header>
      <main className="container">
        <div className="page-heading">
          <div><h1>Shipment overview</h1><p>Monitor dispatch activity and deliveries across the network.</p></div>
          <button onClick={() => void load()} disabled={loading}>Refresh</button>
        </div>
        {offline && <div className="notice">The API is unavailable. Showing offline sample shipments.</div>}
        {error && <div className="notice error" role="alert">{error}</div>}
        {loading ? <p>Loading shipments…</p> : (
          <>
            <SummaryCards shipments={shipments} />
            <section className="panel">
              <div className="toolbar">
                <h2>Shipments</h2>
                <div className="filters">
                  <input aria-label="Search shipments" placeholder="Search shipments, customers, routes…" value={search} onChange={(e) => setSearch(e.target.value)} />
                  <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="">All statuses</option>
                    {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <ShipmentList shipments={visible} onMarkDelivered={offline ? undefined : (id) => void markDelivered(id)} />
            </section>
          </>
        )}
      </main>
    </>
  );
}
