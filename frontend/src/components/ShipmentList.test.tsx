import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi, afterEach } from "vitest";
import ShipmentList from "./ShipmentList";
import type { Shipment, ShipmentStatus } from "../types";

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

const extraShipment: Shipment = {
  id: "NWL-1007",
  customer: "Adventure Works",
  origin: "Seattle, WA",
  destination: "Denver, CO",
  carrier: "Mountain Line",
  driver: "Noah Kim",
  status: "In Transit",
  priority: "High",
  estimatedDelivery: "2026-12-30",
  packages: 12,
  weightKg: 310,
};

const threeShipments = [...fixtures, extraShipment];

describe("ShipmentList", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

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

  it("renders a checkbox for each row and a select-all checkbox in the header", () => {
    render(<ShipmentList shipments={fixtures} onBulkStatusUpdate={vi.fn()} />);
    expect(screen.getByRole("checkbox", { name: "Select all shipments" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Select shipment NWL-1002" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Select shipment NWL-1004" })).toBeInTheDocument();
  });

  it("bulk action bar is hidden when nothing is selected", () => {
    render(<ShipmentList shipments={fixtures} onBulkStatusUpdate={vi.fn()} />);
    expect(screen.queryByText(/selected/)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Apply to selected/ })).not.toBeInTheDocument();
  });

  it("bulk action bar appears after selecting a row", () => {
    render(<ShipmentList shipments={fixtures} onBulkStatusUpdate={vi.fn()} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select shipment NWL-1002" }));
    expect(screen.getByText("1 selected")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Apply to selected" })).toBeInTheDocument();
  });

  it("select-all checks all rows", () => {
    render(<ShipmentList shipments={fixtures} onBulkStatusUpdate={vi.fn()} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select all shipments" }));
    expect(screen.getByRole("checkbox", { name: "Select shipment NWL-1002" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Select shipment NWL-1004" })).toBeChecked();
    expect(screen.getByText("2 selected")).toBeInTheDocument();
  });

  it("select-all then again unchecks all rows", () => {
    render(<ShipmentList shipments={fixtures} onBulkStatusUpdate={vi.fn()} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select all shipments" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Select all shipments" }));
    expect(screen.getByRole("checkbox", { name: "Select shipment NWL-1002" })).not.toBeChecked();
    expect(screen.queryByText(/selected/)).not.toBeInTheDocument();
  });

  it("bulk status dropdown shows all allowed statuses", () => {
    render(<ShipmentList shipments={fixtures} onBulkStatusUpdate={vi.fn()} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select shipment NWL-1002" }));
    const select = screen.getByRole("combobox", { name: "Bulk status" });
    const options = within(select).getAllByRole("option");
    const optionValues = options.map((o) => (o as HTMLOptionElement).value);
    expect(optionValues).toEqual(["Awaiting Dispatch", "In Transit", "Delayed", "Delivered"]);
  });

  it("shows confirmation dialog and calls onBulkStatusUpdate on confirm", async () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);
    const onBulkStatusUpdate = vi.fn().mockResolvedValue([
      { id: "NWL-1002", ok: true },
    ]);
    render(<ShipmentList shipments={fixtures} onBulkStatusUpdate={onBulkStatusUpdate} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select shipment NWL-1002" }));
    const select = screen.getByRole("combobox", { name: "Bulk status" });
    fireEvent.change(select, { target: { value: "Delivered" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply to selected" }));
    expect(confirmSpy).toHaveBeenCalledWith('Update 1 shipment to "Delivered"?');
    await waitFor(() => expect(onBulkStatusUpdate).toHaveBeenCalledWith(["NWL-1002"], "Delivered"));
  });

  it("does not call onBulkStatusUpdate when confirmation is cancelled", () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    const onBulkStatusUpdate = vi.fn();
    render(<ShipmentList shipments={fixtures} onBulkStatusUpdate={onBulkStatusUpdate} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select shipment NWL-1002" }));
    fireEvent.click(screen.getByRole("button", { name: "Apply to selected" }));
    expect(onBulkStatusUpdate).not.toHaveBeenCalled();
  });

  it("shows success notice after all shipments update successfully", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const onBulkStatusUpdate = vi.fn().mockResolvedValue([
      { id: "NWL-1002", ok: true },
      { id: "NWL-1004", ok: true },
    ]);
    render(<ShipmentList shipments={fixtures} onBulkStatusUpdate={onBulkStatusUpdate} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select all shipments" }));
    fireEvent.click(screen.getByRole("button", { name: "Apply to selected" }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("2 shipments updated successfully."),
    );
  });

  it("reports partial failures per shipment", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const onBulkStatusUpdate = vi.fn().mockResolvedValue([
      { id: "NWL-1002", ok: true },
      { id: "NWL-1004", ok: false, error: "Not found" },
    ]);
    render(<ShipmentList shipments={fixtures} onBulkStatusUpdate={onBulkStatusUpdate} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select all shipments" }));
    fireEvent.click(screen.getByRole("button", { name: "Apply to selected" }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("1 updated, 1 failed: NWL-1004."),
    );
  });

  it("disables Apply button while saving", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    let resolve!: (v: { id: string; ok: boolean }[]) => void;
    const onBulkStatusUpdate = vi.fn(
      () => new Promise<{ id: string; ok: boolean }[]>((r) => { resolve = r; }),
    );
    render(<ShipmentList shipments={fixtures} onBulkStatusUpdate={onBulkStatusUpdate} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select shipment NWL-1002" }));
    fireEvent.click(screen.getByRole("button", { name: "Apply to selected" }));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Applying…" })).toBeDisabled(),
    );
    resolve([{ id: "NWL-1002", ok: true }]);
  });

  it("clears selection after bulk apply", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const onBulkStatusUpdate = vi.fn().mockResolvedValue([{ id: "NWL-1002", ok: true }]);
    render(<ShipmentList shipments={fixtures} onBulkStatusUpdate={onBulkStatusUpdate} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select shipment NWL-1002" }));
    fireEvent.click(screen.getByRole("button", { name: "Apply to selected" }));
    await waitFor(() => expect(screen.queryByText("1 selected")).not.toBeInTheDocument());
  });

  it("clear selection button hides bulk bar", () => {
    render(<ShipmentList shipments={fixtures} onBulkStatusUpdate={vi.fn()} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select shipment NWL-1002" }));
    expect(screen.getByText("1 selected")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(screen.queryByText("1 selected")).not.toBeInTheDocument();
  });

  it("prunes hidden selections after a filter change and bulk-updates only visible IDs", async () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);
    const onBulkStatusUpdate = vi.fn().mockResolvedValue([{ id: "NWL-1002", ok: true }]);
    const { rerender } = render(
      <ShipmentList shipments={fixtures} onBulkStatusUpdate={onBulkStatusUpdate} />,
    );

    fireEvent.click(screen.getByRole("checkbox", { name: "Select shipment NWL-1002" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Select shipment NWL-1004" }));
    expect(screen.getByText("2 selected")).toBeInTheDocument();

    rerender(
      <ShipmentList shipments={[fixtures[0]]} onBulkStatusUpdate={onBulkStatusUpdate} />,
    );

    expect(screen.queryByText("NWL-1004")).not.toBeInTheDocument();
    expect(screen.getByText("1 selected")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Select shipment NWL-1002" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Select all shipments" })).toBeChecked();

    fireEvent.click(screen.getByRole("button", { name: "Apply to selected" }));
    expect(confirmSpy).toHaveBeenCalledWith('Update 1 shipment to "In Transit"?');
    await waitFor(() =>
      expect(onBulkStatusUpdate).toHaveBeenCalledWith(["NWL-1002"], "In Transit"),
    );
  });

  it("does not restore pruned selections when the full list is shown again", () => {
    const { rerender } = render(
      <ShipmentList shipments={threeShipments} onBulkStatusUpdate={vi.fn()} />,
    );

    fireEvent.click(screen.getByRole("checkbox", { name: "Select all shipments" }));
    expect(screen.getByText("3 selected")).toBeInTheDocument();

    rerender(
      <ShipmentList shipments={[fixtures[0], extraShipment]} onBulkStatusUpdate={vi.fn()} />,
    );
    expect(screen.getByText("2 selected")).toBeInTheDocument();

    rerender(<ShipmentList shipments={threeShipments} onBulkStatusUpdate={vi.fn()} />);
    expect(screen.getByText("2 selected")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Select shipment NWL-1002" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Select shipment NWL-1004" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Select shipment NWL-1007" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Select all shipments" })).not.toBeChecked();
  });

  it("select-all after filtering only selects currently visible shipments", async () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);
    const onBulkStatusUpdate = vi.fn().mockResolvedValue([
      { id: "NWL-1002", ok: true },
      { id: "NWL-1007", ok: true },
    ]);
    const visible = [fixtures[0], extraShipment];
    const { rerender } = render(
      <ShipmentList shipments={threeShipments} onBulkStatusUpdate={onBulkStatusUpdate} />,
    );

    rerender(<ShipmentList shipments={visible} onBulkStatusUpdate={onBulkStatusUpdate} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select all shipments" }));

    expect(screen.getByText("2 selected")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Select shipment NWL-1002" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Select shipment NWL-1007" })).toBeChecked();
    expect(screen.queryByRole("checkbox", { name: "Select shipment NWL-1004" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Apply to selected" }));
    expect(confirmSpy).toHaveBeenCalledWith('Update 2 shipments to "In Transit"?');
    await waitFor(() =>
      expect(onBulkStatusUpdate).toHaveBeenCalledWith(["NWL-1002", "NWL-1007"], "In Transit"),
    );
  });

  it("hides the bulk bar when a filter leaves no visible selected shipments", () => {
    const { rerender } = render(
      <ShipmentList shipments={fixtures} onBulkStatusUpdate={vi.fn()} />,
    );

    fireEvent.click(screen.getByRole("checkbox", { name: "Select shipment NWL-1004" }));
    expect(screen.getByText("1 selected")).toBeInTheDocument();

    rerender(<ShipmentList shipments={[fixtures[0]]} onBulkStatusUpdate={vi.fn()} />);
    expect(screen.queryByText(/selected/)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Apply to selected/ })).not.toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Select shipment NWL-1002" })).not.toBeChecked();
  });

  it("clears selection and shows the empty state when a reload returns no shipments", () => {
    const { rerender } = render(
      <ShipmentList shipments={fixtures} onBulkStatusUpdate={vi.fn()} />,
    );

    fireEvent.click(screen.getByRole("checkbox", { name: "Select all shipments" }));
    rerender(<ShipmentList shipments={[]} onBulkStatusUpdate={vi.fn()} />);

    expect(screen.getByText("No shipments match your filters.")).toBeInTheDocument();
    expect(screen.queryByText(/selected/)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Apply to selected/ })).not.toBeInTheDocument();
  });

  it("prunes selections for shipments removed by a data reload", async () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);
    const onBulkStatusUpdate = vi.fn().mockResolvedValue([{ id: "NWL-1007", ok: true }]);
    const { rerender } = render(
      <ShipmentList shipments={threeShipments} onBulkStatusUpdate={onBulkStatusUpdate} />,
    );

    fireEvent.click(screen.getByRole("checkbox", { name: "Select all shipments" }));
    rerender(
      <ShipmentList
        shipments={[extraShipment]}
        onBulkStatusUpdate={onBulkStatusUpdate}
      />,
    );

    expect(screen.getByText("1 selected")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Select shipment NWL-1007" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Select all shipments" })).toBeChecked();

    fireEvent.click(screen.getByRole("button", { name: "Apply to selected" }));
    expect(confirmSpy).toHaveBeenCalledWith('Update 1 shipment to "In Transit"?');
    await waitFor(() =>
      expect(onBulkStatusUpdate).toHaveBeenCalledWith(["NWL-1007"], "In Transit"),
    );
  });

  it("keeps an in-flight bulk update scoped to IDs confirmed before the list changes", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    let resolve!: (v: { id: string; ok: boolean }[]) => void;
    const onBulkStatusUpdate = vi.fn(
      () => new Promise<{ id: string; ok: boolean }[]>((r) => { resolve = r; }),
    );
    const { rerender } = render(
      <ShipmentList shipments={fixtures} onBulkStatusUpdate={onBulkStatusUpdate} />,
    );

    fireEvent.click(screen.getByRole("checkbox", { name: "Select shipment NWL-1002" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Select shipment NWL-1004" }));
    fireEvent.click(screen.getByRole("button", { name: "Apply to selected" }));

    await waitFor(() =>
      expect(onBulkStatusUpdate).toHaveBeenCalledWith(["NWL-1002", "NWL-1004"], "In Transit"),
    );

    rerender(
      <ShipmentList shipments={[fixtures[0]]} onBulkStatusUpdate={onBulkStatusUpdate} />,
    );
    expect(onBulkStatusUpdate).toHaveBeenCalledTimes(1);
    expect(onBulkStatusUpdate).toHaveBeenCalledWith(["NWL-1002", "NWL-1004"], "In Transit");

    resolve([
      { id: "NWL-1002", ok: true },
      { id: "NWL-1004", ok: true },
    ]);
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("2 shipments updated successfully."),
    );
  });
});
