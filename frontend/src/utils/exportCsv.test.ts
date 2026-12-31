import { describe, expect, it } from "vitest";
import { buildCsvContent } from "./exportCsv";
import type { Shipment } from "../types";

const base: Shipment = {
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

const withTrailingZero: Shipment = {
  ...base,
  id: "NWL-1002",
  weightKg: 1450.5,
  driver: null,
  status: "Delayed",
};

const exactlyZeroTrailing: Shipment = {
  ...base,
  id: "NWL-1003",
  weightKg: 820.0,
};

describe("buildCsvContent", () => {
  it("produces the correct header row", () => {
    const csv = buildCsvContent([base]);
    const firstLine = csv.split("\r\n")[0];
    expect(firstLine).toBe("ID,Status,Carrier,Driver,Origin,Destination,WeightKg,EstimatedDelivery");
  });

  it("produces a data row with correct column order", () => {
    const csv = buildCsvContent([base]);
    const lines = csv.split("\r\n");
    expect(lines).toHaveLength(2);
    expect(lines[1]).toBe(
      'NWL-1001,In Transit,Desert Freight,Maria Lopez,"Phoenix, AZ","Denver, CO",820.00,2025-07-15'
    );
  });

  it("formats weightKg to 2 decimal places (820 → 820.00)", () => {
    const csv = buildCsvContent([exactlyZeroTrailing]);
    const dataLine = csv.split("\r\n")[1];
    expect(dataLine).toContain("820.00");
  });

  it("formats weightKg with trailing zero (1450.5 → 1450.50)", () => {
    const csv = buildCsvContent([withTrailingZero]);
    const dataLine = csv.split("\r\n")[1];
    expect(dataLine).toContain("1450.50");
  });

  it("maps null driver to empty string in CSV cell", () => {
    const csv = buildCsvContent([withTrailingZero]);
    const dataLine = csv.split("\r\n")[1];
    // driver column is 4th (0-indexed: ID, Status, Carrier, Driver, ...)
    const cols = dataLine.split(",");
    // origin and destination have commas so parse manually up to driver
    // Header: ID,Status,Carrier,Driver,Origin,Destination,WeightKg,EstimatedDelivery
    // Data:   NWL-1002,Delayed,Desert Freight,,"Phoenix, AZ","Denver, CO",1450.50,2025-07-15
    expect(dataLine).toMatch(/^NWL-1002,Delayed,Desert Freight,,/);
    // suppress unused variable
    void cols;
  });

  it("returns only the header when shipments array is empty", () => {
    const csv = buildCsvContent([]);
    expect(csv).toBe("ID,Status,Carrier,Driver,Origin,Destination,WeightKg,EstimatedDelivery");
  });

  it("produces multiple data rows when multiple shipments supplied", () => {
    const csv = buildCsvContent([base, withTrailingZero]);
    const lines = csv.split("\r\n");
    expect(lines).toHaveLength(3);
  });
});

it('quotes a cell containing a carriage-return character', () => {
  const s: Shipment = { ...base, carrier: 'Desert\rFreight' };
  const csv = buildCsvContent([s]);
  const dataLine = csv.split('\r\n')[1];
  expect(dataLine).toContain('"Desert\rFreight"');
});

import { describe as describeExport, it as itExport, expect as expectExport, vi as viExport, beforeEach, afterEach } from "vitest";
import { exportShipmentsCsv } from "./exportCsv";

describeExport("exportShipmentsCsv", () => {
  let createObjectURL: ReturnType<typeof viExport.fn>;
  let revokeObjectURL: ReturnType<typeof viExport.fn>;
  let appendChildSpy: ReturnType<typeof viExport.fn>;
  let removeChildSpy: ReturnType<typeof viExport.fn>;
  let clickSpy: ReturnType<typeof viExport.fn>;

  beforeEach(() => {
    createObjectURL = viExport.fn(() => "blob:fake");
    revokeObjectURL = viExport.fn();
    Object.defineProperty(globalThis, "URL", {
      value: { createObjectURL, revokeObjectURL },
      writable: true,
      configurable: true,
    });
    clickSpy = viExport.fn();
    appendChildSpy = viExport.fn();
    removeChildSpy = viExport.fn();
    viExport.spyOn(document.body, "appendChild").mockImplementation(appendChildSpy);
    viExport.spyOn(document.body, "removeChild").mockImplementation(removeChildSpy);
    viExport.spyOn(document, "createElement").mockReturnValue({ href: "", download: "", click: clickSpy } as unknown as HTMLAnchorElement);
  });

  afterEach(() => {
    viExport.restoreAllMocks();
  });

  itExport("does nothing when shipments array is empty (Export button disabled state)", () => {
    exportShipmentsCsv([]);
    expectExport(createObjectURL).not.toHaveBeenCalled();
    expectExport(clickSpy).not.toHaveBeenCalled();
  });

  itExport("triggers download when shipments are present", () => {
    exportShipmentsCsv([base]);
    expectExport(createObjectURL).toHaveBeenCalledOnce();
    expectExport(clickSpy).toHaveBeenCalledOnce();
    expectExport(revokeObjectURL).toHaveBeenCalledWith("blob:fake");
  });
});
