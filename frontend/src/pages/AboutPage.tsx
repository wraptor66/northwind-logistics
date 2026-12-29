export default function AboutPage() {
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>About Northwind Logistics Portal</h1>
          <p>Operations dashboard for monitoring shipments, carrier performance, and dispatch status.</p>
        </div>
      </div>

      <div className="info-grid">
        <section className="panel">
          <h2>Architecture</h2>
          <p>
            Built with a React, TypeScript, and Vite frontend talking to an ASP.NET Core 8 Web API
            backed by Entity Framework Core and SQLite.
          </p>
        </section>
        <section className="panel">
          <h2>Core API Endpoints</h2>
          <ul>
            <li><code>GET /api/shipments</code> — list and filter shipments</li>
            <li><code>GET /api/shipments/&#123;id&#125;</code> — retrieve one shipment</li>
            <li><code>POST</code> / <code>PATCH /api/shipments/&#123;id&#125;/status</code> — update status</li>
            <li><code>GET /api/carriers</code> — regional carrier summaries</li>
            <li><code>GET /api/exceptions</code> — shipment exceptions</li>
          </ul>
        </section>
      </div>
    </>
  );
}
