import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Link2, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

type MenuProduct = {
  id: string;
  name: string;
  is_active: boolean;
  consumption: { group: string; perUnit: number }[];
};

export type UnmatchedLog = {
  id: string;
  order_item_name: string;
  order_item_quantity: number;
  external_order_number: string | null;
};

const normalize = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** What the database will debit: item quantity × units per item, rounded like `::int`. */
export function debitPreview(quantity: number, product: MenuProduct | undefined) {
  return (product?.consumption ?? [])
    .map((c) => ({ group: c.group, qty: Math.round(quantity * c.perUnit) }))
    .filter((c) => c.qty > 0);
}

export function useStockMenuProducts(restaurantId: string, enabled: boolean) {
  return useQuery({
    queryKey: ["menu_products_stock", restaurantId],
    enabled,
    queryFn: async (): Promise<MenuProduct[]> => {
      const { data, error } = await supabase
        .from("products")
        .select("id,name,is_active,product_stock_consumption(quantity_per_unit,stock_groups(name))")
        .eq("restaurant_id", restaurantId)
        .order("name");
      if (error) throw error;
      return (data ?? []).map((p) => ({
        id: p.id,
        name: p.name,
        is_active: p.is_active,
        consumption: (p.product_stock_consumption ?? []).map((c) => ({
          group: c.stock_groups?.name ?? "—",
          perUnit: Number(c.quantity_per_unit),
        })),
      }));
    },
  });
}

/** Lets the store pick the menu product for an iFood/Quero item that was not debited. */
export function LinkExternalItemDialog({
  restaurantId, log, onLinked,
}: { restaurantId: string; log: UnmatchedLog; onLinked: () => void }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [remember, setRemember] = useState(true);
  const [saving, setSaving] = useState(false);
  const { data: products = [], isLoading, isError } = useStockMenuProducts(restaurantId, open);

  useEffect(() => {
    if (open) { setSearch(""); setSelectedId(null); setRemember(true); }
  }, [open]);

  const filtered = useMemo(() => {
    const q = normalize(search.trim());
    return q ? products.filter((p) => normalize(p.name).includes(q)) : products;
  }, [products, search]);

  const selected = products.find((p) => p.id === selectedId);
  const preview = debitPreview(log.order_item_quantity, selected);
  const previewText = preview.map((c) => `−${c.qty} ${c.group}`).join(", ");

  const submit = async () => {
    if (!selected || preview.length === 0) return;
    setSaving(true);
    const { error } = await supabase.rpc("link_external_stock_item", {
      _log_id: log.id, _product_id: selected.id, _remember: remember,
    });
    setSaving(false);
    if (error) {
      toast.error(error.message);
      // Someone may have linked it meanwhile: show the current state.
      onLinked();
      return;
    }
    toast.success(`Estoque debitado: ${previewText}`);
    setOpen(false);
    onLinked();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="mt-1">
          <Link2 className="w-4 h-4 mr-1" />Escolher produto e debitar
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Escolher produto do cardápio</DialogTitle>
          <DialogDescription>
            Pedido #{log.external_order_number ?? "—"}: <span className="font-medium text-foreground">{log.order_item_quantity}x {log.order_item_name}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar no cardápio" className="pl-8" />
          </div>

          <div className="max-h-[45vh] overflow-y-auto rounded-md border divide-y" role="listbox" aria-label="Produtos do cardápio">
            {isLoading && <div className="p-4 text-sm text-muted-foreground text-center">Carregando cardápio…</div>}
            {isError && <div className="p-4 text-sm text-destructive text-center">Não foi possível carregar o cardápio.</div>}
            {!isLoading && !isError && filtered.length === 0 && (
              <div className="p-4 text-sm text-muted-foreground text-center">Nenhum produto encontrado.</div>
            )}
            {filtered.map((p) => {
              const items = debitPreview(log.order_item_quantity, p);
              const disabled = items.length === 0;
              const isSelected = p.id === selectedId;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={disabled}
                  onClick={() => setSelectedId(p.id)}
                  className={`w-full text-left p-3 text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${isSelected ? "bg-primary/10 ring-1 ring-inset ring-primary" : "hover:bg-muted"}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-medium">{p.name}</span>
                    {!p.is_active && <Badge variant="outline" className="shrink-0">Pausado</Badge>}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {disabled ? "Sem grupo de estoque vinculado" : items.map((c) => `−${c.qty} ${c.group}`).join(", ")}
                  </div>
                </button>
              );
            })}
          </div>

          <label className="flex items-start gap-2 text-sm cursor-pointer">
            <Checkbox checked={remember} onCheckedChange={(v) => setRemember(v === true)} className="mt-0.5" />
            <span>Usar este produto automaticamente nos próximos pedidos com o item “{log.order_item_name}” (iFood e Quero)</span>
          </label>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          {selected && <div className="text-sm text-muted-foreground sm:mr-auto self-center">Será debitado: <span className="font-medium text-destructive">{previewText}</span></div>}
          <Button onClick={submit} disabled={!selected || preview.length === 0 || saving}>
            {saving ? "Debitando…" : "Debitar do estoque"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Item names linked by hand; removing one makes that item go back to name matching. */
export function SavedExternalLinks({ restaurantId, canEdit }: { restaurantId: string; canEdit: boolean }) {
  const qc = useQueryClient();
  const { data: links = [] } = useQuery({
    queryKey: ["external_product_links", restaurantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("external_product_links")
        .select("id,item_name,products(name)")
        .eq("restaurant_id", restaurantId)
        .order("item_name");
      if (error) throw error;
      return data ?? [];
    },
  });

  if (links.length === 0) return null;

  const remove = async (id: string) => {
    const { error } = await supabase.from("external_product_links").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Vínculo removido");
    qc.invalidateQueries({ queryKey: ["external_product_links", restaurantId] });
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Itens vinculados manualmente ({links.length})</CardTitle>
        <div className="text-xs text-muted-foreground">Valem para iFood e Quero. Quando esse item chega num pedido entregue, é debitado como o produto escolhido.</div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y">
          {links.map((l) => (
            <div key={l.id} className="p-3 text-sm flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="font-medium break-words">{l.item_name}</div>
                <div className="text-xs text-muted-foreground break-words">→ {l.products?.name ?? "produto removido"}</div>
              </div>
              {canEdit && (
                <Button size="icon" variant="ghost" className="shrink-0" onClick={() => remove(l.id)} aria-label={`Remover vínculo de ${l.item_name}`}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
