# Northwind Logistics Operations Portal

The Northwind Logistics Operations Portal gives dispatchers and operations managers a single view of shipments, carriers, and delivery status. This repository is a demonstration application for Tri→Solver™. All shipment and customer data is synthetic.

## Stack

- **Frontend:** React, TypeScript, and Vite (`frontend/`)
- **Backend:** ASP.NET Core Web API on .NET 8 (`backend/`)

## Run locally

### Backend

Requires the .NET 8 SDK.

```bash
cd backend
dotnet restore
dotnet run --launch-profile http
```

The API listens on http://localhost:5080. Check http://localhost:5080/health.

### Frontend

Requires Node.js 20 or later.

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Vite proxies `/api` requests to the backend. If the API is unavailable, the portal displays built-in sample shipments and indicates that it is showing offline data.

Build the frontend with `npm run build`.

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/shipments` | List shipments. Optional filters: `status`, `search` |
| GET | `/api/shipments/{id}` | Get one shipment |
| PATCH | `/api/shipments/{id}/status` | Update status with JSON such as `{"status":"Delivered"}` |
| GET | `/api/shipments/summary` | Get shipment counts by status |
| GET | `/health` | Check API health |

Shipment data is stored in memory and resets when the backend restarts.

## Delivery workflow

Tri→Solver™ reads Jira work items and opens draft pull requests against `main`. Generated Frames Studio artifacts are committed under `trisolver/<JIRA-KEY>/` for review.
