import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as api from "../api/shipmentsApi";
import type { CarrierSummary } from "../types";
import CarriersPage from "./CarriersPage";

const baseCarriers: CarrierSummary[] = [
  {
    id: 1,
    name: "Desert Freight",
    code: "DFRT",
    serviceRegion: "Southwest",
    contactEmail: "dispatch@desertfreight.example",
    onTimeRate: 96.4,
    isActive: true,
    driverCount: 2,
    shipmentCount: 2,
  },
  {
    id: 2,
    name: "Central Haul",
    code: "CHUL",
    serviceRegion: "Midwest",
    contactEmail: "ops@centralhaul.example",
    onTimeRate: 93.8,
    isActive: false,
    driverCount: 3,
    shipmentCount: 3,
  },
];

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("CarriersPage", () => {
  it("renders carriers with Availability column showing Active/Inactive", async () => {
    vi.spyOn(api, "fetchCarriers").mockResolvedValue(baseCarriers);
    render(<CarriersPage />);
    await screen.findByText("Desert Freight");
    expect(screen.getByText("Central Haul")).toBeInTheDocument();

    const rows = screen.getAllByRole("row");
    const df = rows.find((r) => within(r).queryByText("Desert Freight"))!;
    const ch = rows.find((r) => within(r).queryByText("Central Haul"))!;
    expect(within(df).getByText("Active")).toBeInTheDocument();
    expect(within(ch).getByText("Inactive")).toBeInTheDocument();
  });

  it("filters carriers by Active availability", async () => {
    vi.spyOn(api, "fetchCarriers").mockResolvedValue(baseCarriers);
    render(<CarriersPage />);
    await screen.findByText("Desert Freight");

    const filterSelect = screen.getByRole("combobox", { name: "Filter by availability" });
    fireEvent.change(filterSelect, { target: { value: "Active" } });

    expect(screen.getByText("Desert Freight")).toBeInTheDocument();
    expect(screen.queryByText("Central Haul")).not.toBeInTheDocument();
  });

  it("filters carriers by Inactive availability", async () => {
    vi.spyOn(api, "fetchCarriers").mockResolvedValue(baseCarriers);
    render(<CarriersPage />);
    await screen.findByText("Desert Freight");

    const filterSelect = screen.getByRole("combobox", { name: "Filter by availability" });
    fireEvent.change(filterSelect, { target: { value: "Inactive" } });

    expect(screen.queryByText("Desert Freight")).not.toBeInTheDocument();
    expect(screen.getByText("Central Haul")).toBeInTheDocument();
  });

  it("opens inline edit form prefilled with current email", async () => {
    vi.spyOn(api, "fetchCarriers").mockResolvedValue(baseCarriers);
    render(<CarriersPage />);
    await screen.findByText("Desert Freight");

    const rows = screen.getAllByRole("row");
    const df = rows.find((r) => within(r).queryByText("Desert Freight"))!;
    fireEvent.click(within(df).getByRole("button", { name: /Edit contact for Desert Freight/ }));

    const input = within(df).getByRole("textbox", { name: /Edit contact email for Desert Freight/ });
    expect(input).toHaveValue("dispatch@desertfreight.example");
  });

  it("shows error for blank email", async () => {
    vi.spyOn(api, "fetchCarriers").mockResolvedValue(baseCarriers);
    render(<CarriersPage />);
    await screen.findByText("Desert Freight");

    const rows = screen.getAllByRole("row");
    const df = rows.find((r) => within(r).queryByText("Desert Freight"))!;
    fireEvent.click(within(df).getByRole("button", { name: /Edit contact for Desert Freight/ }));

    const input = within(df).getByRole("textbox", { name: /Edit contact email for Desert Freight/ });
    fireEvent.change(input, { target: { value: "" } });
    fireEvent.click(within(df).getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Email is required.")).toBeInTheDocument();
  });

  it("shows error for malformed email", async () => {
    vi.spyOn(api, "fetchCarriers").mockResolvedValue(baseCarriers);
    render(<CarriersPage />);
    await screen.findByText("Desert Freight");

    const rows = screen.getAllByRole("row");
    const df = rows.find((r) => within(r).queryByText("Desert Freight"))!;
    fireEvent.click(within(df).getByRole("button", { name: /Edit contact for Desert Freight/ }));

    const input = within(df).getByRole("textbox", { name: /Edit contact email for Desert Freight/ });
    fireEvent.change(input, { target: { value: "not-an-email" } });
    fireEvent.click(within(df).getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Please enter a valid email address.")).toBeInTheDocument();
  });

  it("shows error for email longer than 160 characters", async () => {
    vi.spyOn(api, "fetchCarriers").mockResolvedValue(baseCarriers);
    render(<CarriersPage />);
    await screen.findByText("Desert Freight");

    const rows = screen.getAllByRole("row");
    const df = rows.find((r) => within(r).queryByText("Desert Freight"))!;
    fireEvent.click(within(df).getByRole("button", { name: /Edit contact for Desert Freight/ }));

    const longEmail = "a".repeat(155) + "@b.co";
    const input = within(df).getByRole("textbox", { name: /Edit contact email for Desert Freight/ });
    fireEvent.change(input, { target: { value: longEmail } });
    fireEvent.click(within(df).getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Email must be 160 characters or fewer.")).toBeInTheDocument();
  });

  it("cancel closes form without changing email", async () => {
    vi.spyOn(api, "fetchCarriers").mockResolvedValue(baseCarriers);
    render(<CarriersPage />);
    await screen.findByText("Desert Freight");

    const rows = screen.getAllByRole("row");
    const df = rows.find((r) => within(r).queryByText("Desert Freight"))!;
    fireEvent.click(within(df).getByRole("button", { name: /Edit contact for Desert Freight/ }));

    const input = within(df).getByRole("textbox", { name: /Edit contact email for Desert Freight/ });
    fireEvent.change(input, { target: { value: "changed@example.com" } });
    fireEvent.click(within(df).getByRole("button", { name: "Cancel" }));

    expect(within(df).queryByRole("textbox")).not.toBeInTheDocument();
    expect(within(df).getByText("dispatch@desertfreight.example")).toBeInTheDocument();
  });

  it("successfully saves a valid new email and updates the row", async () => {
    vi.spyOn(api, "fetchCarriers").mockResolvedValue(baseCarriers);
    const updated: CarrierSummary = { ...baseCarriers[0], contactEmail: "new@desertfreight.example" };
    vi.spyOn(api, "updateCarrierContact").mockResolvedValue(updated);
    render(<CarriersPage />);
    await screen.findByText("Desert Freight");

    const rows = screen.getAllByRole("row");
    const df = rows.find((r) => within(r).queryByText("Desert Freight"))!;
    fireEvent.click(within(df).getByRole("button", { name: /Edit contact for Desert Freight/ }));

    const input = within(df).getByRole("textbox", { name: /Edit contact email for Desert Freight/ });
    fireEvent.change(input, { target: { value: "new@desertfreight.example" } });
    fireEvent.click(within(df).getByRole("button", { name: "Save" }));

    await waitFor(() =>
      expect(api.updateCarrierContact).toHaveBeenCalledWith(1, "new@desertfreight.example"),
    );

    expect(await within(df).findByText("new@desertfreight.example")).toBeInTheDocument();
    expect(within(df).queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("shows save error from API and keeps displayed email unchanged", async () => {
    vi.spyOn(api, "fetchCarriers").mockResolvedValue(baseCarriers);
    vi.spyOn(api, "updateCarrierContact").mockRejectedValue(new Error("ContactEmail is required."));
    render(<CarriersPage />);
    await screen.findByText("Desert Freight");

    const rows = screen.getAllByRole("row");
    const df = rows.find((r) => within(r).queryByText("Desert Freight"))!;
    fireEvent.click(within(df).getByRole("button", { name: /Edit contact for Desert Freight/ }));

    const input = within(df).getByRole("textbox", { name: /Edit contact email for Desert Freight/ });
    fireEvent.change(input, { target: { value: "valid@email.com" } });
    fireEvent.click(within(df).getByRole("button", { name: "Save" }));

    expect(await screen.findByText("ContactEmail is required.")).toBeInTheDocument();
  });

  it("pause service calls confirm and updates availability on confirmation", async () => {
    vi.spyOn(api, "fetchCarriers").mockResolvedValue(baseCarriers);
    const paused: CarrierSummary = { ...baseCarriers[0], isActive: false };
    vi.spyOn(api, "updateCarrierAvailability").mockResolvedValue(paused);
    vi.spyOn(window, "confirm").mockReturnValue(true);

    render(<CarriersPage />);
    await screen.findByText("Desert Freight");

    const rows = screen.getAllByRole("row");
    const df = rows.find((r) => within(r).queryByText("Desert Freight"))!;
    fireEvent.click(within(df).getByRole("button", { name: /Pause service for Desert Freight/ }));

    await waitFor(() =>
      expect(api.updateCarrierAvailability).toHaveBeenCalledWith(1, false),
    );
    expect(await within(df).findByText("Inactive")).toBeInTheDocument();
  });

  it("cancel on confirm does not change availability", async () => {
    vi.spyOn(api, "fetchCarriers").mockResolvedValue(baseCarriers);
    vi.spyOn(api, "updateCarrierAvailability");
    vi.spyOn(window, "confirm").mockReturnValue(false);

    render(<CarriersPage />);
    await screen.findByText("Desert Freight");

    const rows = screen.getAllByRole("row");
    const df = rows.find((r) => within(r).queryByText("Desert Freight"))!;
    fireEvent.click(within(df).getByRole("button", { name: /Pause service for Desert Freight/ }));

    expect(api.updateCarrierAvailability).not.toHaveBeenCalled();
    expect(within(df).getByText("Active")).toBeInTheDocument();
  });

  it("restore service marks carrier Active", async () => {
    vi.spyOn(api, "fetchCarriers").mockResolvedValue(baseCarriers);
    const restored: CarrierSummary = { ...baseCarriers[1], isActive: true };
    vi.spyOn(api, "updateCarrierAvailability").mockResolvedValue(restored);
    vi.spyOn(window, "confirm").mockReturnValue(true);

    render(<CarriersPage />);
    await screen.findByText("Central Haul");

    const rows = screen.getAllByRole("row");
    const ch = rows.find((r) => within(r).queryByText("Central Haul"))!;
    fireEvent.click(within(ch).getByRole("button", { name: /Restore service for Central Haul/ }));

    await waitFor(() =>
      expect(api.updateCarrierAvailability).toHaveBeenCalledWith(2, true),
    );
    expect(await within(ch).findByText("Active")).toBeInTheDocument();
  });

  it("shows offline notice and disables edit/availability buttons when offline", async () => {
    vi.spyOn(api, "fetchCarriers").mockRejectedValue(new Error("offline"));
    render(<CarriersPage />);

    expect(
      await screen.findByText("The API is unavailable. Showing offline sample carriers."),
    ).toBeInTheDocument();

    const editButtons = screen.queryAllByRole("button", { name: /Edit contact/ });
    editButtons.forEach((btn) => expect(btn).toBeDisabled());

    const pauseButtons = screen.queryAllByRole("button", { name: /Pause service|Restore service/ });
    pauseButtons.forEach((btn) => expect(btn).toBeDisabled());
  });
});
