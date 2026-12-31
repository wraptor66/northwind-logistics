# Northwind Logistics Operations Portal

The Northwind Logistics Operations Portal gives dispatchers and operations managers a single view of shipments, carriers, drivers, exceptions, and delivery status. This repository is a demonstration application for Tri→Solver™. All shipment, carrier, driver, and customer data is synthetic.

## Tech Stack

- **Frontend (`frontend/`):** React 18, TypeScript, Vite 6, React Router v6, Vitest + React Testing Library, and the Northwind navy/amber CSS design system (`src/styles/theme.css`).
- **Backend (`backend/`):** ASP.NET Core 8 Web API, Entity Framework Core 8 with **SQLite** (`northwind.db`, auto-created and seeded on startup with zero external database setup), and Swashbuckle Swagger/OpenAPI.
- **Tests (`tests/` & `frontend/`):** xUnit controller tests against in-memory SQLite (`tests/NorthwindLogistics.Api.Tests/`) and Vitest component tests (`frontend/src/components/ShipmentList.test.tsx`).

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 20+](https://nodejs.org/) and npm

## Run Locally

### 1. Backend API

```bash
cd backend
dotnet restore
dotnet run --launch-profile http
```

- The API listens on `http://localhost:5080`.
- On first startup, `DbInitializer` creates `backend/northwind.db` and seeds 6 carriers, 10 drivers, 12 synthetic shipments (`NWL-1001` through `NWL-1008`, `NWL-2041`, `NWL-2098`, `NWL-2104`, `NWL-2119`), and 4 shipment exceptions.
- Interactive Swagger UI is enabled in `Development` at `http://localhost:5080/swagger` (OpenAPI JSON at `http://localhost:5080/swagger/v1/swagger.json`).
- Health check: `http://localhost:5080/health`.

### 2. Frontend Portal

```bash
cd frontend
npm ci
npm run dev
```

- Open `http://localhost:5173`.
- Vite proxies `/api` requests to `http://localhost:5080`.
- If the API is unavailable, the portal automatically falls back to built-in offline sample data and displays an offline notice.

### Build & Test

```bash
# Backend build and xUnit tests
dotnet build backend/NorthwindLogistics.Api.csproj
dotnet test tests/NorthwindLogistics.Api.Tests/NorthwindLogistics.Api.Tests.csproj

# Frontend production build and Vitest component tests
cd frontend
npm run build
npm test
```

## Data Model

The EF Core `NorthwindDbContext` defines four relational entities in `backend/Models/`:

- **`Shipment`** — core shipment record (`Id`, `Customer`, `Origin`, `Destination`, `CarrierId`, `DriverId`, `Status`, `Priority`, `EstimatedDelivery`, `Packages`, `WeightKg`).
- **`Carrier`** — regional freight carrier (`Name`, `Code`, `ServiceRegion`, `ContactEmail`, `OnTimeRate`, `IsActive`).
- **`Driver`** — carrier-assigned driver (`FullName`, `LicenseNumber`, `Phone`, `Status`, `CarrierId`).
- **`ShipmentException`** — operational exception tied to a shipment (`ShipmentId`, `Code`, `Severity`, `Description`, `ReportedAtUtc`, `Resolved`). Named `ShipmentException` rather than `Exception` to avoid clashing with `System.Exception`.

Allowed shipment statuses (`ShipmentStatuses.All`): `Awaiting Dispatch`, `In Transit`, `Delayed`, `Delivered`.

## API Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/shipments` | List shipments. Optional query filters: `status`, `search` |
| `GET` | `/api/shipments/{id}` | Get a single shipment by ID |
| `POST` | `/api/shipments/{id}/status` | Update shipment status |
| `PATCH` | `/api/shipments/{id}/status` | Update shipment status (alias for `POST`) |
| `GET` | `/api/shipments/summary` | Shipment counts overall and by status |
| `GET` | `/api/carriers` | List carriers with driver and shipment counts |
| `GET` | `/api/exceptions` | List shipment exceptions (optional `resolved=true\|false`) |
| `GET` | `/health` | API health check |
| `GET` | `/swagger/v1/swagger.json` | OpenAPI 3.0 specification (Development) |

### Example `curl` Requests

```bash
# List all shipments
curl -s http://localhost:5080/api/shipments

# Filter shipments by status and search term
curl -s "http://localhost:5080/api/shipments?status=Delayed&search=Fabrikam"

# Get a single shipment by ID
curl -s http://localhost:5080/api/shipments/NWL-1002

# Update shipment status (POST)
curl -s -X POST http://localhost:5080/api/shipments/NWL-1003/status \
  -H "Content-Type: application/json" \
  -d '{"status":"In Transit"}'

# Update shipment status (PATCH)
curl -s -X PATCH http://localhost:5080/api/shipments/NWL-1003/status \
  -H "Content-Type: application/json" \
  -d '{"status":"Delivered"}'

# Fetch Swagger OpenAPI JSON
curl -s http://localhost:5080/swagger/v1/swagger.json
```

## Repository Structure

```text
northwind-logistics/
├── backend/
│   ├── Controllers/
│   │   ├── CarriersController.cs
│   │   ├── ExceptionsController.cs
│   │   └── ShipmentsController.cs
│   ├── Data/
│   │   ├── DbInitializer.cs
│   │   └── NorthwindDbContext.cs
│   ├── Models/
│   │   ├── Carrier.cs
│   │   ├── Driver.cs
│   │   ├── Shipment.cs
│   │   └── ShipmentException.cs
│   ├── Properties/launchSettings.json
│   ├── NorthwindLogistics.Api.csproj
│   ├── Program.cs
│   └── appsettings.json
├── frontend/
│   ├── src/
│   │   ├── api/shipmentsApi.ts
│   │   ├── components/
│   │   │   ├── AppShell.tsx
│   │   │   ├── FilterControls.tsx
│   │   │   ├── ShipmentList.tsx
│   │   │   ├── ShipmentList.test.tsx
│   │   │   ├── StatusBadge.tsx
│   │   │   └── SummaryCards.tsx
│   │   ├── data/sampleShipments.ts
│   │   ├── pages/
│   │   │   ├── AboutPage.tsx
│   │   │   └── CarriersPage.tsx
│   │   ├── styles/theme.css
│   │   ├── test/setup.ts
│   │   ├── App.tsx
│   │   ├── index.css
│   │   ├── main.tsx
│   │   └── types.ts
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── vitest.config.ts
├── tests/
│   └── NorthwindLogistics.Api.Tests/
│       ├── NorthwindLogistics.Api.Tests.csproj
│       └── ShipmentsControllerTests.cs
└── trisolver/
    └── .roundtrip-check.txt
```

## Bulk Status Update (NWL-21)

Dispatchers can update multiple shipments at once from the Shipment overview table:

1. **Select rows** using the per-row checkbox or the **select-all** checkbox in the table header.
2. A **bulk action bar** appears above the table whenever one or more rows are selected.
3. Choose a target status from the **Bulk status** dropdown (Awaiting Dispatch, In Transit, Delayed, Delivered).
4. Click **Apply to selected** — a confirmation dialog shows how many shipments will be affected.
5. Each shipment is updated via `PATCH /api/shipments/{id}/status` individually.
6. After the batch completes, a **result notice** reports how many succeeded and lists any that failed by ID.

## Delivery Workflow

Tri→Solver™ reads Jira work items and opens draft pull requests against `main`. Generated Frames Studio artifacts are committed under `trisolver/<JIRA-KEY>/` for review.
