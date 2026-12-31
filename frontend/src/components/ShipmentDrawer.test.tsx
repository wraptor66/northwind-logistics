import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Shipment } from "../types";
import ShipmentDrawer from "./ShipmentDrawer";
import ShipmentList from "./ShipmentList";

const shipment: Shipment = {
  id: "NWL-1002",
  customer: "Fabrikam Foods",
  origin: "Dallas, TX",
  destination: "Chicago, IL",
  carrier: "Central Haul",
  driver: "James Carter",
  status: "Delayed",
  priority: "Critical",
  estimatedDelivery: "2026-12-28",
  packages: 40,
  weightKg: 1450,
};

const shipmentNullDriver: Shipment = {
  ...shipment,
  id: "NWL-1003",
  driver: null,
  status: "Awaiting Dispatch",
};

describe("ShipmentDrawer", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => shipment,
      }),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("is hidden when no shipment is selected (drawer not rendered)", () => {
    render(<ShipmentList shipments={[shipment]} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens the drawer when a row is clicked and shows required fields", async () => {
    const onRowClick = vi.fn();
    const { rerender } = render(
      <ShipmentList shipments={[shipment]} onRowClick={onRowClick} />,
    );

    fireEvent.click(screen.getByText("NWL-1002"));
    expect(onRowClick).toHaveBeenCalledWith(shipment);

    // Simulate App rendering the drawer
    rerender(
      <>
        <ShipmentList shipments={[shipment]} onRowClick={onRowClick} />
        <ShipmentDrawer shipment={shipment} offline={false} onClose={vi.fn()} />
      </>,
    );

    const dialog = await screen.findByRole("dialog");
    expect(dialog).toBeInTheDocument();

    // All required fields visible
    expect(dialog).toHaveTextContent("NWL-1002");
    expect(dialog).toHaveTextContent("Delayed");
    expect(dialog).toHaveTextContent("Central Haul");
    expect(dialog).toHaveTextContent("James Carter");
    expect(dialog).toHaveTextContent("Dallas, TX");
    expect(dialog).toHaveTextContent("Chicago, IL");
    expect(dialog).toHaveTextContent("1450 kg");
    expect(dialog).toHaveTextContent("2026-12-28");
  });

  it("shows 'Unassigned' when driver is null", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => shipmentNullDriver,
      }),
    );

    render(<ShipmentDrawer shipment={shipmentNullDriver} offline={false} onClose={vi.fn()} />);

    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveTextContent("Unassigned");
  });

  it("closes when Escape is pressed", async () => {
    const onClose = vi.fn();
    render(<ShipmentDrawer shipment={shipment} offline={false} onClose={onClose} />);

    await screen.findByRole("dialog");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });

  it("closes when the backdrop is clicked", async () => {
    const onClose = vi.fn();
    render(<ShipmentDrawer shipment={shipment} offline={false} onClose={onClose} />);

    await screen.findByRole("dialog");
    fireEvent.click(screen.getByTestId("drawer-backdrop"));
    expect(onClose).toHaveBeenCalled();
  });

  it("closes when the close button is clicked", async () => {
    const onClose = vi.fn();
    render(<ShipmentDrawer shipment={shipment} offline={false} onClose={onClose} />);

    await screen.findByRole("dialog");
    fireEvent.click(screen.getByRole("button", { name: "Close drawer" }));
    expect(onClose).toHaveBeenCalled();
  });

  it("works in offline / sample mode without calling fetch", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    render(<ShipmentDrawer shipment={shipment} offline={true} onClose={vi.fn()} />);

    const dialog = await screen.findByRole("dialog");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(dialog).toHaveTextContent("Central Haul");
    expect(dialog).toHaveTextContent("1450 kg");
  });

  it("fetches fresh detail from the API in online mode", async () => {
    const freshShipment: Shipment = { ...shipment, weightKg: 9999 };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => freshShipment,
      }),
    );

    render(<ShipmentDrawer shipment={shipment} offline={false} onClose={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByRole("dialog")).toHaveTextContent("9999 kg");
    });
  });
});
