import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const { rpc, from } = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc, from } }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { toast } from "sonner";
import { LinkExternalItemDialog } from "./LinkExternalItemDialog";

const menu = [
  { id: "p15", name: "15 Coxinhas", is_active: true, product_stock_consumption: [{ quantity_per_unit: 15, stock_groups: { name: "Coxinhas" } }] },
  { id: "pcoca", name: "Coca-Cola 1l", is_active: false, product_stock_consumption: [{ quantity_per_unit: 1, stock_groups: { name: "Bebidas 1L" } }] },
  { id: "ppromo", name: "Promoção 25 coxinhas", is_active: true, product_stock_consumption: [] },
];
from.mockReturnValue({
  select: () => ({ eq: () => ({ order: () => Promise.resolve({ data: menu, error: null }) }) }),
});

const log = { id: "log1", order_item_name: "Oferta Relâmpago - 15 Coxinhas Minis", order_item_quantity: 2, external_order_number: "ABC123" };

function open(onLinked = vi.fn()) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <LinkExternalItemDialog restaurantId="r1" log={log} onLinked={onLinked} />
    </QueryClientProvider>,
  );
  fireEvent.click(screen.getByRole("button", { name: /escolher produto e debitar/i }));
  return onLinked;
}

describe("LinkExternalItemDialog", () => {
  afterEach(() => { rpc.mockReset(); vi.mocked(toast.success).mockReset(); vi.mocked(toast.error).mockReset(); });

  it("lists the menu with what each product would debit, paused ones included", async () => {
    open();
    expect(await screen.findByRole("option", { name: /15 Coxinhas.*−30 Coxinhas/ })).toBeEnabled();
    expect(screen.getByRole("option", { name: /Coca-Cola 1l.*Pausado.*−2 Bebidas 1L/ })).toBeEnabled();
    expect(screen.getByRole("option", { name: /Promoção 25 coxinhas.*Sem grupo de estoque/ })).toBeDisabled();
    fireEvent.change(screen.getByPlaceholderText("Buscar no cardápio"), { target: { value: "coca" } });
    expect(screen.queryByRole("option", { name: /15 Coxinhas/ })).toBeNull();
  });

  it("debits the chosen product and remembers it by default", async () => {
    rpc.mockResolvedValue({ data: 30, error: null });
    const onLinked = open();
    const debit = screen.getByRole("button", { name: "Debitar do estoque" });
    expect(debit).toBeDisabled();
    fireEvent.click(await screen.findByRole("option", { name: /15 Coxinhas/ }));
    expect(screen.getByText(/Será debitado/)).toHaveTextContent("−30 Coxinhas");
    fireEvent.click(debit);
    await waitFor(() => expect(onLinked).toHaveBeenCalled());
    expect(rpc).toHaveBeenCalledWith("link_external_stock_item", { _log_id: "log1", _product_id: "p15", _remember: true });
    expect(toast.success).toHaveBeenCalledWith("Estoque debitado: −30 Coxinhas");
  });

  it("can debit once without remembering, and reports refusals", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "Este item já foi processado" } });
    const onLinked = open();
    fireEvent.click(await screen.findByRole("option", { name: /Coca-Cola 1l/ }));
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Debitar do estoque" }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Este item já foi processado"));
    expect(rpc).toHaveBeenCalledWith("link_external_stock_item", { _log_id: "log1", _product_id: "pcoca", _remember: false });
    expect(onLinked).toHaveBeenCalled();
  });
});
