import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter } from "@/components/ui/alert-dialog";
import { formatBRL, ORDER_STATUS_LABELS, PUB_CATEGORY_LABELS } from "@/lib/format";

type PubItem = Tables<"pub_items">;
type PubOrder = Tables<"pub_orders">;

const EMPTY_ITEM = {
  name: "",
  category: "drink_autoral",
  description: "",
  garnish_note: "",
  price: 0,
  cost_price: 0,
  stock_qty: 20,
  available: true,
};

export function PubManager({ items, orders }: { items: PubItem[]; orders: PubOrder[] }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_ITEM);
  const [orderToDelete, setOrderToDelete] = useState<PubOrder | null>(null);

  const deleteOrder = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase.from("pub_orders").delete().eq("id", id).select("id");
      if (error) throw error;
      if (!data?.length) throw new Error("Não foi possível apagar o pedido. Verifique sua permissão ou atualize a página.");
    },
    onSuccess: () => {
      setOrderToDelete(null);
      toast.success("Pedido apagado.");
      void qc.invalidateQueries({ queryKey: ["pub_orders"] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Erro ao apagar pedido."),
  });

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_ITEM);
    setOpen(true);
  }

  function openEdit(item: PubItem) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      category: item.category,
      description: item.description,
      garnish_note: item.garnish_note,
      price: Number(item.price),
      cost_price: Number(item.cost_price),
      stock_qty: item.stock_qty,
      available: item.available,
    });
    setOpen(true);
  }

  const saveItem = useMutation({
    mutationFn: async () => {
      if (!form.name.trim()) throw new Error("Nome do item é obrigatório.");
      if (form.price < 0 || form.cost_price < 0 || form.stock_qty < 0) {
        throw new Error("Valores não podem ser negativos.");
      }
      if (editingId) {
        const { error } = await supabase.from("pub_items").update(form).eq("id", editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("pub_items").insert(form);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success(editingId ? "Item do cardápio atualizado." : "Item adicionado ao cardápio.");
      setOpen(false);
      void qc.invalidateQueries({ queryKey: ["pub_items"] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Erro ao salvar item."),
  });

  const deleteItem = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("pub_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Item removido do cardápio.");
      void qc.invalidateQueries({ queryKey: ["pub_items"] });
    },
  });

  const updateOrderStatus = useMutation({
    mutationFn: async ({ order, status }: { order: PubOrder; status: string }) => {
      const { error } = await supabase.from("pub_orders").update({ status }).eq("id", order.id);
      if (error) throw error;
      if (status === "paid" && order.status !== "paid" && Number(order.total_amount) > 0) {
        await supabase.from("erp_transactions").insert({
          type: "income",
          category: "pub_order",
          description: `Pedido Pub — ${order.customer_name} (${order.table_number})`,
          amount: Number(order.total_amount),
        });
      }
    },
    onSuccess: () => {
      toast.success("Status do pedido atualizado.");
      void qc.invalidateQueries({ queryKey: ["pub_orders"] });
      void qc.invalidateQueries({ queryKey: ["erp_transactions"] });
    },
  });

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold uppercase">Pedidos do Pub ({orders.length})</h2>
        {orders.length === 0 ? (
          <p className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
            Nenhum pedido recebido ainda. Os pedidos feitos em /pub aparecem aqui.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {orders.map((o) => {
              const lines = Array.isArray(o.items) ? (o.items as Array<{ name?: string; qty?: number }>) : [];
              return (
                <div key={o.id} className="rounded-lg border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-foreground">
                        {o.customer_name} · <span className="text-pub-amber">{o.table_number}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {lines.map((l) => `${l.qty ?? 1}x ${l.name ?? "Item"}`).join(", ")}
                      </p>
                    </div>
                    <span className="font-display text-xl font-bold text-pub-amber">
                      {formatBRL(o.total_amount)}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3">
                    <Badge variant="secondary">{ORDER_STATUS_LABELS[o.status] ?? o.status}</Badge>
                    <select
                      className="h-8 rounded border border-input bg-background px-2 text-xs"
                      value={o.status}
                      onChange={(e) => updateOrderStatus.mutate({ order: o, status: e.target.value })}
                    >
                      <option value="open">Aberto</option>
                      <option value="preparing">Preparando</option>
                      <option value="ready">Pronto</option>
                      <option value="delivered">Entregue</option>
                      <option value="paid">Pago (Lançar no Caixa)</option>
                      <option value="cancelled">Cancelado</option>
                    </select>
                  </div>
                  <div className="mt-3 flex justify-end">
                    <Button variant="ghost" size="sm" className="text-destructive" aria-label={`Apagar pedido de ${o.customer_name}`} onClick={() => setOrderToDelete(o)} disabled={deleteOrder.isPending}>
                      <Trash2 className="mr-1.5 h-4 w-4" />
                      Apagar pedido
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold uppercase">Cardápio do Pub ({items.length})</h2>
          <Button size="sm" onClick={openNew}>
            <Plus className="mr-1.5 h-4 w-4" />
            Novo Item
          </Button>
        </div>
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Categoria</th>
                <th className="px-4 py-3">Estoque</th>
                <th className="px-4 py-3">Preço</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-foreground">{item.name}</p>
                    <p className="line-clamp-1 text-xs text-muted-foreground">{item.description}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {PUB_CATEGORY_LABELS[item.category] ?? item.category}
                  </td>
                  <td className="px-4 py-3">{item.stock_qty} un.</td>
                  <td className="px-4 py-3 font-semibold text-pub-amber">{formatBRL(item.price)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <Button size="icon" variant="ghost" onClick={() => openEdit(item)} aria-label="Editar">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => deleteItem.mutate(item.id)} aria-label="Excluir">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <AlertDialog open={orderToDelete !== null} onOpenChange={(isOpen) => { if (!isOpen && !deleteOrder.isPending) setOrderToDelete(null); }}>
        <AlertDialogContent className="max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Apagar pedido?</AlertDialogTitle>
            <AlertDialogDescription>
              O pedido de {orderToDelete?.customer_name} ({orderToDelete?.table_number}) será apagado permanentemente. Esta ação não pode ser desfeita. Lançamentos já registrados no caixa não serão excluídos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <Button variant="outline" disabled={deleteOrder.isPending} onClick={() => setOrderToDelete(null)}>Cancelar</Button>
            <Button variant="destructive" disabled={deleteOrder.isPending} onClick={() => { if (orderToDelete) deleteOrder.mutate(orderToDelete.id); }}>
              <Trash2 className="mr-1.5 h-4 w-4" />
              {deleteOrder.isPending ? "Apagando..." : "Apagar pedido"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl uppercase">
              {editingId ? "Editar Item do Pub" : "Novo Item no Cardápio"}
            </DialogTitle>
          </DialogHeader>
          <form
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              saveItem.mutate();
            }}
          >
            <div className="sm:col-span-2">
              <Label>Nome</Label>
              <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <Label>Categoria</Label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="drink_autoral">Drinks Autorais</option>
                <option value="chopp_cerveja">Chopps & Cervejas</option>
                <option value="sem_alcool">Sem Álcool (Zero Km)</option>
                <option value="burguer_prato">Burguers & Pratos</option>
                <option value="petisco">Petiscos da Garagem</option>
              </select>
            </div>
            <div>
              <Label>Estoque (un.)</Label>
              <Input type="number" min={0} value={form.stock_qty} onChange={(e) => setForm({ ...form, stock_qty: Number(e.target.value) })} />
            </div>
            <div>
              <Label>Preço (R$)</Label>
              <Input type="number" min={0} step="0.01" required value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
            </div>
            <div>
              <Label>Custo (R$)</Label>
              <Input type="number" min={0} step="0.01" value={form.cost_price} onChange={(e) => setForm({ ...form, cost_price: Number(e.target.value) })} />
            </div>
            <div className="sm:col-span-2">
              <Label>Descrição / Ingredientes</Label>
              <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Label>Decoração / Apresentação Automotiva</Label>
              <Input value={form.garnish_note} onChange={(e) => setForm({ ...form, garnish_note: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" className="w-full" disabled={saveItem.isPending}>
                {saveItem.isPending ? "Salvando..." : "Salvar Item"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}