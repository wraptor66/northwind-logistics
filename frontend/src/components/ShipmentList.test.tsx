import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ShipmentList from "./ShipmentList";
import type { Shipment } from "../types";

const fixtures: Shipment[] = [
  {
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
  },
  {
    id: "NWL-1004",
    customer: "Tailspin Toys",
    origin: "Atlanta, GA",
    destination: "Miami, FL",
    carrier: "Southern Route",
    driver: "Aisha Patel",
    status: "Delivered",
    priority: "Normal",
    estimatedDelivery: "2026-12-29",
    packages: 18,
    weightKg: 460,
  },
];

describe("ShipmentList", () => {
  it("renders shipment rows with status badges and Mark delivered action for active shipments", () => {
    const onMarkDelivered = vi.fn();
    render(<ShipmentList shipments={fixtures} onMarkDelivered={onMarkDelivered} />);

    expect(screen.getByText("NWL-1002")).toBeInTheDocument();
    expect(screen.getByText("Fabrikam Foods")).toBeInTheDocument();
    expect(screen.getByText("Delayed")).toBeInTheDocument();
    expect(screen.getByText("Delivered")).toBeInTheDocument();

    const buttons = screen.getAllByRole("button", { name: "Mark delivered" });
    expect(buttons).toHaveLength(1);

    fireEvent.click(buttons[0]);
    expect(onMarkDelivered).toHaveBeenCalledWith("NWL-1002");
  });

  it("renders empty state when no shipments match", () => {
    render(<ShipmentList shipments={[]} />);
    expect(screen.getByText("No shipments match your filters.")).toBeInTheDocument();
  });
});
