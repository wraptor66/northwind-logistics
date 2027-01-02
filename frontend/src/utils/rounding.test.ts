import { describe, expect, it } from "vitest";
import { kgToLb, lbToKg, roundTo2AwayFromZero } from "./rounding";

describe("roundTo2AwayFromZero", () => {
  it.each([
    [1.005, 1.01],
    [2.675, 2.68],
    [-0.125, -0.13],
    [0.125, 0.13],
    [1.004, 1],
    [1.006, 1.01],
    [-1.005, -1.01],
    [9.995, 10],
    [0, 0],
    [1.2e-7, 0],
    [1e21, 1e21],
  ])("rounds %s to %s using midpoint rounding away from zero", (value, expected) => {
    expect(roundTo2AwayFromZero(value)).toBe(expected);
  });

  it("rejects non-finite values", () => {
    expect(() => roundTo2AwayFromZero(Number.NaN)).toThrow(RangeError);
    expect(() => roundTo2AwayFromZero(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});

describe("lbToKg", () => {
  it.each([
    [0, 0],
    [1, 0.45],
    [2.5, 1.13],
    [10, 4.54],
    [100, 45.36],
    [220.46, 100],
    [-100, -45.36],
  ])("converts %s lb to %s kg", (lb, expectedKg) => {
    expect(lbToKg(lb)).toBe(expectedKg);
  });
});

describe("kgToLb", () => {
  it.each([
    [0, 0],
    [0.45, 0.99],
    [1, 2.2],
    [10, 22.05],
    [45.36, 100],
    [100, 220.46],
    [-45.36, -100],
  ])("converts %s kg to %s lb", (kg, expectedLb) => {
    expect(kgToLb(kg)).toBe(expectedLb);
  });
});
