export type ConsumptionDetail = {
  item_name: string;
  ordered_quantity: number;
  quantity_per_unit: number;
  quantity: number;
  component_type: string;
};

/** Only immutable details saved with the movement may describe its consumption. */
export function readConsumptionDetails(value: unknown): ConsumptionDetail[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((line) => {
    if (!line || typeof line !== "object" || typeof line.item_name !== "string") return [];
    const ordered = Number(line.ordered_quantity);
    const perUnit = Number(line.quantity_per_unit);
    const quantity = Number(line.quantity);
    if (![ordered, perUnit, quantity].every(Number.isFinite) || ordered <= 0 || perUnit <= 0 || quantity <= 0) return [];
    return [{ item_name: line.item_name, ordered_quantity: ordered, quantity_per_unit: perUnit, quantity, component_type: String(line.component_type ?? "product") }];
  });
}
