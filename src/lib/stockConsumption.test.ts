import { describe, expect, it } from "vitest";
import { readConsumptionDetails } from "./stockConsumption";

describe("saved stock consumption", () => {
  it("keeps 50 coxinhas and one drink as separate stock records", () => {
    const coxinhas = readConsumptionDetails([{ item_name: "50 Coxinhas", ordered_quantity: 1, quantity_per_unit: 50, quantity: 50 }]);
    const drinks = readConsumptionDetails([{ item_name: "Coca", ordered_quantity: 1, quantity_per_unit: 1, quantity: 1 }]);
    expect(coxinhas.map(line => line.quantity)).toEqual([50]);
    expect(drinks.map(line => line.quantity)).toEqual([1]);
  });
  it("does not invent composition for historical movements", () => {
    expect(readConsumptionDetails(null)).toEqual([]);
    expect(readConsumptionDetails([])).toEqual([]);
  });
  it("rejects invalid consumption values", () => {
    expect(readConsumptionDetails([{ item_name: "Coca", ordered_quantity: 1, quantity_per_unit: "invalid", quantity: 1 }])).toEqual([]);
  });
});
