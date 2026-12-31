import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { MemoryRouter } from "react-router-dom";
import App from "./App";
import * as shipmentsApi from "./api/shipmentsApi";
import type { Shipment } from "./types";

const sampleShipment: Shipment = {
  id: "NWL-1001",
  customer: "Contoso Retail",
  origin: "Phoenix, AZ",
  destination: "Denver, CO",
  carrier: "Desert Freight",
  driver: "Maria Lopez",
  status: "In Transit",
  priority: "High",
  estimatedDelivery: "2025-07-15",
  packages: 24,
  weightKg: 820,
};

describe("ShipmentDashboard — Export CSV button disabled state", () => {
  beforeEach(() => {
    vi.spyOn(shipmentsApi, "fetchShipments");
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("Export CSV button is disabled when the shipments list is empty", async () => {
    vi.mocked(shipmentsApi.fetchShipments).mockResolvedValue([]);
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>
    );
    const btn = await screen.findByRole("button", { name: /export csv/i });
    expect(btn).toBeDisabled();
  });

  it("Export CSV button is enabled when shipments are present", async () => {
    vi.mocked(shipmentsApi.fetchShipments).mockResolvedValue([sampleShipment]);
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /export csv/i })).not.toBeDisabled();
    });
  });
});
