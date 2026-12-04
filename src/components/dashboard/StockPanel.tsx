import { useEffect, useRef, useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { usePermissions } from "@/hooks/usePermissions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { AlertTriangle, Package, History, Settings2, Utensils, ShoppingBag, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { LinkExternalItemDialog, SavedExternalLinks } from "./LinkExternalItemDialog";
import { readConsumptionDetails } from "@/lib/stockConsumption";

type ExternalSource = "ifood" | "quero";
type ExternalLog = {
  id: string;
  source: ExternalSource;
  order_id: string | null;
  external_order_number: string | null;
  order_item_name: string;
  order_item_quantity: number;
  matched_product_name: string | null;
  stock_group_name: string | null;
  quantity_debited: number;
  status: string;
  notes: string | null;
  created_at: string;
};

const externalStatusLabel: Record<string, string> = {
  debited: "Debitado",
  no_product_match: "Sem produto correspondente",
  no_stock_link: "Produto sem grupo de estoque",
  skipped: "Ignorado (desativado)",
  error: "Erro",
};
/** Items the automatic debit could not place; the store can link them by hand. */
const UNMATCHED_STATUSES = ["no_product_match", "no_stock_link"];
const externalStatusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  debited: "default",
  no_product_match: "destructive",
  no_stock_link: "secondary",
  skipped: "outline",
  error: "destructive",
};

type StockGroup = { id: string; name: string; is_active: boolean; allow_add: boolean; allow_subtract: boolean; allow_set: boolean };
type StockRow = { id: string; group_id: string; quantity: number; updated_at: string };
type Movement = {
  id: string; group_id: string; quantity: number; type: string;
  notes: string | null; created_at: string; reference_id: string | null;
  consumption_details?: unknown;
};

const HISTORY_PAGE_SIZE = 50;
const HISTORY_DAYS = 60;

const movementLabel: Record<string, string> = {
  supply_delivery: "Entrega de insumo",
  order_consumption: "Consumo do pedido",
  order_revert: "Pedido revertido",
  manual_adjust: "Ajuste manual",
};

export function StockPanel({ restaurantId }: { restaurantId: string }) {
  const qc = useQueryClient();
  const { can } = usePermissions(restaurantId);
  const canEdit = can("stock.edit");

  const { data: groups = [] } = useQuery({
    queryKey: ["stock_groups"],
    queryFn: async () => {
      const { data, error } = await supabase.from("stock_groups").select("*").order("sort_order");
      if (error) throw error;
      return (data ?? []) as StockGroup[];
    },
  });

  const { data: stock = [] } = useQuery({
    queryKey: ["restaurant_stock", restaurantId],
    queryFn: async () => {
      const { data } = await supabase.from("restaurant_stock").select("*").eq("restaurant_id", restaurantId);
      return (data ?? []) as StockRow[];
    },
  });

  const [historyFilter, setHistoryFilter] = useState<"all" | "in" | "out">("all");
  const [historyPage, setHistoryPage] = useState(1);
  const historyTopRef = useRef<HTMLDivElement>(null);

  // Histórico paginado no servidor: só os últimos HISTORY_DAYS dias, HISTORY_PAGE_SIZE por página.
  const { data: movementsPage } = useQuery({
    queryKey: ["stock_movements", restaurantId, historyFilter, historyPage],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const since = new Date(Date.now() - HISTORY_DAYS * 24 * 60 * 60 * 1000).toISOString();
      const from = (historyPage - 1) * HISTORY_PAGE_SIZE;
      let q = supabase.from("stock_movements").select("*", { count: "exact" })
        .eq("restaurant_id", restaurantId).gte("created_at", since);
      if (historyFilter === "in") q = q.gt("quantity", 0);
      if (historyFilter === "out") q = q.lt("quantity", 0);
      const { data, count, error } = await q.order("created_at", { ascending: false }).order("id").range(from, from + HISTORY_PAGE_SIZE - 1);
      if (error) throw error;
      return { rows: (data ?? []) as Movement[], total: count ?? 0 };
    },
  });
  const movements = movementsPage?.rows ?? [];
  const totalMovements = movementsPage?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalMovements / HISTORY_PAGE_SIZE));

  // Se o total diminuir (filtro, tempo real), volta para a última página existente.
  useEffect(() => {
    if (movementsPage && historyPage > totalPages) setHistoryPage(totalPages);
  }, [movementsPage, historyPage, totalPages]);

  const changeHistoryFilter = (f: "all" | "in" | "out") => {
    setHistoryFilter(f);
    setHistoryPage(1);
  };
  const goToHistoryPage = (p: number) => {
    setHistoryPage(p);
    historyTopRef.current?.scrollIntoView({ block: "start" });
  };

  const orderRefIds = Array.from(new Set(
    movements.filter(m => (m.type === "order_consumption" || m.type === "order_revert") && m.reference_id).map(m => m.reference_id as string)
  ));

  const { data: orderInfo = {} } = useQuery({
    queryKey: ["stock_movement_orders", restaurantId, orderRefIds.join(",")],
    enabled: orderRefIds.length > 0,
    queryFn: async () => {
      const { data: orders, error: orderError } = await supabase
        .from("orders")
        .select("id,order_number,customer_name,customer_phone,order_type,external_source,external_display_id")
        .eq("restaurant_id", restaurantId)
        .in("id", orderRefIds);
      if (orderError) throw orderError;
      const items: { order_id: string; product_name: string; quantity: number }[] = [];
      for (let offset = 0; ; offset += 1000) {
        const { data, error } = await supabase.from("order_items").select("order_id,product_name,quantity").in("order_id", orderRefIds).order("id").range(offset, offset + 999);
        if (error) throw error;
        items.push(...(data ?? []));
        if (!data || data.length < 1000) break;
      }
      const map: Record<string, { number: number; name: string; phone: string; source: string; items: { name: string; qty: number }[] }> = {};
      (orders ?? []).forEach((o: any) => {
        const source = o.external_source === "ifood" ? "iFood" : o.external_source === "quero" ? "Quero" : o.order_type === "pdv" ? "PDV" : o.order_type === "pickup" ? "Retirada" : "Delivery próprio";
        map[o.id] = { number: o.order_number, name: o.customer_name, phone: o.customer_phone, source, items: [] };
      });
      (items ?? []).forEach((it: any) => {
        if (map[it.order_id]) map[it.order_id].items.push({ name: it.product_name, qty: it.quantity });
      });
      return map;
    },
  });

  useEffect(() => {
    const ch = supabase.channel(`stock-${restaurantId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "restaurant_stock", filter: `restaurant_id=eq.${restaurantId}` },
        () => qc.invalidateQueries({ queryKey: ["restaurant_stock", restaurantId] }))
      .on("postgres_changes", { event: "*", schema: "public", table: "stock_movements", filter: `restaurant_id=eq.${restaurantId}` },
        () => qc.invalidateQueries({ queryKey: ["stock_movements", restaurantId] }))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [restaurantId, qc]);

  const stockMap = Object.fromEntries(stock.map(s => [s.group_id, s]));
  const groupMap = Object.fromEntries(groups.map(g => [g.id, g]));

  const describeMovement = (m: Movement): { title: string; subtitle?: string } => {
    if ((m.type === "order_consumption" || m.type === "order_revert") && m.reference_id) {
      const info = (orderInfo as any)[m.reference_id];
      if (info) {
        const itemsTxt = info.items.map((i: any) => `${i.qty}x ${i.name}`).join(", ");
        const head = m.type === "order_consumption" ? "Consumo do pedido" : "Estorno do pedido";
        const customer = [info.name, info.phone].filter(Boolean).join(" ");
        return {
          title: `${info.source} · ${head} #${info.number}${customer ? ` — ${customer}` : ""}`,
          subtitle: itemsTxt ? `Itens vendidos: ${itemsTxt}` : undefined,
        };
      }
    }
    return { title: movementLabel[m.type] ?? m.type, subtitle: m.notes ?? undefined };
  };

  const rangeStart = totalMovements === 0 ? 0 : (historyPage - 1) * HISTORY_PAGE_SIZE + 1;
  const rangeEnd = Math.min(historyPage * HISTORY_PAGE_SIZE, totalMovements);

  return (
    <Tabs defaultValue="balance" className="space-y-4">
      <TabsList className="w-full sm:w-auto grid grid-cols-2 sm:grid-cols-4 sm:flex">
        <TabsTrigger value="balance"><Package className="w-4 h-4 mr-2" />Saldo atual</TabsTrigger>
        <TabsTrigger value="history"><History className="w-4 h-4 mr-2" />Histórico</TabsTrigger>
        <TabsTrigger value="ifood"><Utensils className="w-4 h-4 mr-2" />Estoque iFood</TabsTrigger>
        <TabsTrigger value="quero"><ShoppingBag className="w-4 h-4 mr-2" />Estoque Quero</TabsTrigger>
      </TabsList>

      <TabsContent value="balance" className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {groups.filter(g => g.is_active).map(g => {
            const qty = stockMap[g.id]?.quantity ?? 0;
            const negative = qty <= 0;
            return (
              <Card key={g.id} className={negative ? "border-destructive/50" : ""}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center justify-between gap-2 flex-wrap">
                    <span className="truncate">{g.name}</span>
                    {negative && <Badge variant="destructive"><AlertTriangle className="w-3 h-3 mr-1" />Sem estoque</Badge>}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex items-end justify-between">
                  <div className={`text-3xl font-bold ${negative ? "text-destructive" : ""}`}>{qty}</div>
                  {canEdit && (g.allow_add || g.allow_subtract || g.allow_set) && (
                    <ManualAdjustDialog
                      restaurantId={restaurantId}
                      group={g}
                      currentQty={qty}
                      onSaved={() => {
                        qc.invalidateQueries({ queryKey: ["restaurant_stock", restaurantId] });
                        qc.invalidateQueries({ queryKey: ["stock_movements", restaurantId] });
                      }}
                    />
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
        {groups.length === 0 && (
          <Card><CardContent className="py-10 text-center text-muted-foreground">Nenhum grupo de estoque cadastrado pelo administrador.</CardContent></Card>
        )}
      </TabsContent>

      <TabsContent value="history" className="space-y-3">
        <div ref={historyTopRef} className="grid grid-cols-3 gap-2 scroll-mt-20 sm:flex sm:flex-wrap">
          <Button size="sm" variant={historyFilter === "all" ? "default" : "outline"} onClick={() => changeHistoryFilter("all")}>Todos</Button>
          <Button size="sm" variant={historyFilter === "in" ? "default" : "outline"} onClick={() => changeHistoryFilter("in")}>Entradas</Button>
          <Button size="sm" variant={historyFilter === "out" ? "default" : "outline"} onClick={() => changeHistoryFilter("out")}>Saídas</Button>
        </div>
        <MovementList
          title={historyFilter === "in" ? "Entradas no estoque" : historyFilter === "out" ? "Saídas / consumo" : "Movimentações"}
          description={`Últimos ${HISTORY_DAYS} dias`}
          empty={movementsPage ? `Sem movimentações nos últimos ${HISTORY_DAYS} dias.` : "Carregando…"}
          movements={movements}
          groupMap={groupMap}
          describe={describeMovement}
        />
        {totalMovements > 0 && (
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="text-xs text-muted-foreground">
              Mostrando {rangeStart}–{rangeEnd} de {totalMovements} movimentação(ões)
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => goToHistoryPage(historyPage - 1)} disabled={historyPage <= 1}>
                <ChevronLeft className="w-4 h-4" /> Anterior
              </Button>
              <span className="text-sm tabular-nums">Página {historyPage} de {totalPages}</span>
              <Button variant="outline" size="sm" onClick={() => goToHistoryPage(historyPage + 1)} disabled={historyPage >= totalPages}>
                Próxima <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </TabsContent>

      <TabsContent value="ifood" className="space-y-3">
        <ExternalStockTab restaurantId={restaurantId} source="ifood" canEdit={canEdit} />
      </TabsContent>
      <TabsContent value="quero" className="space-y-3">
        <ExternalStockTab restaurantId={restaurantId} source="quero" canEdit={canEdit} />
      </TabsContent>
    </Tabs>
  );
}

function ExternalStockTab({
  restaurantId, source, canEdit,
}: { restaurantId: string; source: ExternalSource; canEdit: boolean }) {
  const qc = useQueryClient();
  const table = source === "ifood" ? "ihub_integrations" : "quero_integrations";
  const label = source === "ifood" ? "iFood" : "Quero Delivery";

  const { data: integration, isLoading } = useQuery({
    queryKey: [table, restaurantId, "auto_stock"],
    queryFn: async () => {
      const { data } = await supabase.from(table as any).select("id, auto_stock_enabled, enabled").eq("restaurant_id", restaurantId).maybeSingle();
      return data as { id: string; auto_stock_enabled: boolean; enabled: boolean } | null;
    },
  });

  const [onlyUnmatched, setOnlyUnmatched] = useState(false);

  const { data: logs = [] } = useQuery({
    queryKey: ["external_stock_logs", restaurantId, source, onlyUnmatched],
    queryFn: async () => {
      let q = supabase.from("external_stock_logs")
        .select("*").eq("restaurant_id", restaurantId).eq("source", source);
      if (onlyUnmatched) q = q.in("status", UNMATCHED_STATUSES);
      const { data } = await q.order("created_at", { ascending: false }).limit(200);
      return (data ?? []) as ExternalLog[];
    },
  });

  const { data: unmatchedCount = 0 } = useQuery({
    queryKey: ["external_stock_logs", restaurantId, source, "unmatched_count"],
    queryFn: async () => {
      const { count } = await supabase.from("external_stock_logs")
        .select("id", { count: "exact", head: true })
        .eq("restaurant_id", restaurantId).eq("source", source).in("status", UNMATCHED_STATUSES);
      return count ?? 0;
    },
  });

  const refreshAfterLink = () => {
    qc.invalidateQueries({ queryKey: ["external_stock_logs", restaurantId] });
    qc.invalidateQueries({ queryKey: ["external_product_links", restaurantId] });
    qc.invalidateQueries({ queryKey: ["restaurant_stock", restaurantId] });
    qc.invalidateQueries({ queryKey: ["stock_movements", restaurantId] });
  };

  const toggleAuto = async (next: boolean) => {
    if (!integration) {
      toast.error(`Configure a integração ${label} primeiro.`);
      return;
    }
    const { error } = await supabase.from(table as any).update({ auto_stock_enabled: next }).eq("id", integration.id);
    if (error) return toast.error(error.message);
    toast.success(next ? "Estoque automático ativado" : "Estoque automático desativado");
    qc.invalidateQueries({ queryKey: [table, restaurantId, "auto_stock"] });
  };

  return (
    <>
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Estoque automático — {label}</CardTitle></CardHeader>
        <CardContent className="flex items-start sm:items-center justify-between gap-4 flex-col sm:flex-row">
          <div className="text-sm text-muted-foreground">
            Quando ativado, o sistema busca cada item dos pedidos {label} entregues no cardápio
            (comparando pelo nome) e debita automaticamente os grupos de estoque vinculados.
            Maiúsculas, acentos e diferenças pequenas (até 10% das letras) são aceitas, mas os números
            precisam ser iguais. Produtos pausados também contam. Itens não reconhecidos podem ser
            vinculados manualmente abaixo.
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-sm">{integration?.auto_stock_enabled ? "Ativo" : "Inativo"}</span>
            <Switch
              checked={!!integration?.auto_stock_enabled}
              onCheckedChange={toggleAuto}
              disabled={!canEdit || isLoading || !integration}
            />
          </div>
        </CardContent>
      </Card>

      <SavedExternalLinks restaurantId={restaurantId} canEdit={canEdit} />

      <Card>
        <CardHeader className="pb-2 space-y-2">
          <CardTitle className="text-base">Logs de débito ({logs.length})</CardTitle>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <Button size="sm" variant={!onlyUnmatched ? "default" : "outline"} onClick={() => setOnlyUnmatched(false)}>Todos</Button>
            <Button size="sm" variant={onlyUnmatched ? "default" : "outline"} onClick={() => setOnlyUnmatched(true)}>
              Não debitados ({unmatchedCount})
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {logs.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground text-sm">
              {onlyUnmatched
                ? `Nenhum item ${label} pendente de vínculo.`
                : `Sem registros ainda. Eles aparecerão aqui quando pedidos ${label} forem marcados como entregues.`}
            </div>
          ) : (
            <div className="divide-y">
              {logs.map(l => (
                <div key={l.id} className="p-3 text-sm space-y-1">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div className="font-medium">
                      Pedido #{l.external_order_number ?? "—"} ·{" "}
                      <span className="text-muted-foreground font-normal">
                        {new Date(l.created_at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}
                      </span>
                    </div>
                    <Badge variant={externalStatusVariant[l.status] ?? "secondary"}>
                      {externalStatusLabel[l.status] ?? l.status}
                    </Badge>
                  </div>
                  <div className="text-xs">
                    <span className="text-muted-foreground">Item do pedido:</span>{" "}
                    <span className="font-medium">{l.order_item_quantity}x {l.order_item_name}</span>
                  </div>
                  {l.matched_product_name && (
                    <div className="text-xs">
                      <span className="text-muted-foreground">Produto do cardápio:</span>{" "}
                      <span>{l.matched_product_name}</span>
                    </div>
                  )}
                  {l.status === "debited" && (
                    <div className="text-xs">
                      <span className="text-muted-foreground">Debitado:</span>{" "}
                      <span className="font-bold text-destructive">−{l.quantity_debited}</span>{" "}
                      do grupo <span className="font-medium">{l.stock_group_name}</span>
                    </div>
                  )}
                  {l.notes && <div className="text-xs italic text-muted-foreground">{l.notes}</div>}
                  {canEdit && l.order_id && UNMATCHED_STATUSES.includes(l.status) && (
                    <LinkExternalItemDialog restaurantId={restaurantId} log={l} onLinked={refreshAfterLink} />
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}

function MovementList({
  title, description, empty, movements, groupMap, describe,
}: {
  title: string;
  description?: string;
  empty: string;
  movements: Movement[];
  groupMap: Record<string, StockGroup>;
  describe: (m: Movement) => { title: string; subtitle?: string };
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
        {description && <div className="text-xs text-muted-foreground">{description}</div>}
      </CardHeader>
      <CardContent className="p-0">
        {movements.length === 0 ? (
          <div className="py-10 text-center text-muted-foreground text-sm">{empty}</div>
        ) : (
          <div className="divide-y">
            {movements.map(m => {
              const d = describe(m);
              return (
                <div key={m.id} className="p-3 flex items-start justify-between gap-3 text-sm">
                  <div className="min-w-0 flex-1">
                    <div className="font-medium break-words">{groupMap[m.group_id]?.name ?? "Grupo não encontrado"}</div>
                    <div className="text-xs text-muted-foreground">
                      {d.title} · {new Date(m.created_at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}
                    </div>
                    {d.subtitle && (
                      <div className="text-xs text-muted-foreground break-words">{d.subtitle}</div>
                    )}
                    {readConsumptionDetails(m.consumption_details).map((line, index) => (
                      <div key={index} className="text-xs mt-1 break-words">
                        {line.ordered_quantity} × {line.item_name} · {line.quantity_per_unit} por unidade = <strong>{line.quantity} {groupMap[m.group_id]?.name ?? "unidades"}</strong>
                      </div>
                    ))}
                    {m.notes && m.notes !== d.subtitle && <div className="text-xs text-muted-foreground mt-1 break-words">{m.notes}</div>}
                    {(m.type === "order_consumption" || m.type === "order_revert") && readConsumptionDetails(m.consumption_details).length === 0 && !m.notes?.includes("→") && (
                      <div className="text-xs text-muted-foreground mt-1">Registro antigo: sem composição de consumo gravada.</div>
                    )}
                  </div>
                  <div className={`font-bold tabular-nums text-right w-24 shrink-0 ${m.quantity >= 0 ? "text-success" : "text-destructive"}`}>
                    {m.quantity >= 0 ? "+" : ""}{m.quantity}
                    <div className="text-xs font-normal break-words">{groupMap[m.group_id]?.name ?? "unidades"}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ManualAdjustDialog({
  restaurantId, group, currentQty, onSaved,
}: {
  restaurantId: string; group: StockGroup; currentQty: number; onSaved: () => void;
}) {
  const allowed = {
    add: group.allow_add ?? true,
    subtract: group.allow_subtract ?? true,
    set: group.allow_set ?? true,
  };
  const onlySubtract = allowed.subtract && !allowed.add && !allowed.set;
  const initialMode: "add" | "subtract" | "set" =
    allowed.add ? "add" : allowed.subtract ? "subtract" : "set";

  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"add" | "subtract" | "set">(initialMode);
  const [value, setValue] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (open) setMode(initialMode); }, [open]);

  const num = Math.trunc(Number(value) || 0);
  const delta =
    mode === "add" ? num :
    mode === "subtract" ? -num :
    num - currentQty;
  const resultQty = currentQty + delta;
  const notesRequired = true;
  const wouldGoNegative = mode === "subtract" && resultQty < 0;

  const submit = async () => {
    if (!Number.isFinite(Number(value)) || value === "") return toast.error("Informe um número");
    if (mode !== "set" && num <= 0) return toast.error("Informe uma quantidade positiva");
    if (delta === 0) return toast.error("Sem alteração");
    if (notesRequired && !notes.trim()) return toast.error("Preencha as observações");
    if (wouldGoNegative) return toast.error("Este grupo não pode ficar negativo");

    setSaving(true);
    try {
      const { data: existing } = await supabase.from("restaurant_stock")
        .select("id,quantity").eq("restaurant_id", restaurantId).eq("group_id", group.id).maybeSingle();
      if (existing) {
        const { error } = await supabase.from("restaurant_stock")
          .update({ quantity: existing.quantity + delta, updated_at: new Date().toISOString() })
          .eq("id", existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("restaurant_stock")
          .insert({ restaurant_id: restaurantId, group_id: group.id, quantity: delta });
        if (error) throw error;
      }
      const { error: mvErr } = await supabase.from("stock_movements").insert({
        restaurant_id: restaurantId, group_id: group.id, quantity: delta,
        type: "manual_adjust",
        notes: notes.trim() || (mode === "set" ? `Ajuste para ${num}` : null),
      });
      if (mvErr) throw mvErr;
      toast.success("Estoque ajustado");
      setOpen(false); setValue(""); setNotes("");
      onSaved();
    } catch (e: any) {
      toast.error(e?.message ?? "Erro ao ajustar");
    } finally {
      setSaving(false);
    }
  };

  const valueLabel =
    mode === "add" ? "Quantidade a somar" :
    mode === "subtract" ? "Digite a quantidade a ser subtraída" :
    "Novo total";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline"><Settings2 className="w-4 h-4 mr-1" />Ajustar</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Ajuste manual — {group.name}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="text-sm text-muted-foreground">Saldo atual: <span className="font-bold text-foreground">{currentQty}</span></div>
          {!onlySubtract && (
            <div className="flex flex-wrap gap-2">
              {allowed.add && (
                <Button type="button" size="sm" variant={mode === "add" ? "default" : "outline"} onClick={() => setMode("add")}>Somar</Button>
              )}
              {allowed.subtract && (
                <Button type="button" size="sm" variant={mode === "subtract" ? "default" : "outline"} onClick={() => setMode("subtract")}>Subtrair</Button>
              )}
              {allowed.set && (
                <Button type="button" size="sm" variant={mode === "set" ? "default" : "outline"} onClick={() => setMode("set")}>Definir total</Button>
              )}
            </div>
          )}
          <div>
            <Label>{valueLabel}</Label>
            <Input
              type="number"
              step="1"
              min={mode === "set" ? undefined : 0}
              value={value}
              onChange={(e) => {
                const v = e.target.value;
                setValue(mode === "set" ? v : v.replace(/^-/, ""));
              }}
              placeholder="0"
            />
            {value !== "" && (
              <p className={`text-xs mt-1 ${wouldGoNegative ? "text-destructive" : "text-muted-foreground"}`}>
                Resultado: {resultQty}
                {wouldGoNegative && " — não permitido para este grupo"}
              </p>
            )}
          </div>
          <div>
            <Label>Motivo do ajuste <span className="text-destructive">*</span></Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder={notesRequired ? "Obrigatório: descreva o motivo" : "Ex.: contagem física"}
              required={notesRequired}
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={saving || value === "" || wouldGoNegative}>
            {saving ? "Salvando..." : "Salvar ajuste"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
