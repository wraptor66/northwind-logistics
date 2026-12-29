import { useEffect, useState } from "react";
import { fetchCarriers } from "../api/shipmentsApi";
import { sampleCarriers } from "../data/sampleShipments";
import type { CarrierSummary } from "../types";

export default function CarriersPage() {
  const [carriers, setCarriers] = useState<CarrierSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);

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

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Carrier network</h1>
          <p>Active regional freight partners, fleet coverage, and on-time performance.</p>
        </div>
      </div>
      {offline && <div className="notice">The API is unavailable. Showing offline sample carriers.</div>}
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
                  <th>Dispatch Contact</th>
                </tr>
              </thead>
              <tbody>
                {carriers.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.name}</strong></td>
                    <td>{c.code}</td>
                    <td>{c.serviceRegion}</td>
                    <td>{c.onTimeRate.toFixed(1)}%</td>
                    <td>{c.driverCount}</td>
                    <td>{c.shipmentCount}</td>
                    <td>{c.contactEmail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
