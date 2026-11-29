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
import { formatBRL, formatKm, VEHICLE_STATUS_LABELS } from "@/lib/format";

type Vehicle = Tables<"vehicles">;

const EMPTY_FORM = {
  brand: "",
  model: "",
  version: "",
  year_fab: 2024,
  year_model: 2024,
  price: 0,
  cost_price: 0,
  km: 0,
  fuel: "Flex",
  transmission: "Automático",
  color: "Preta",
  status: "available",
  image_url: "",
  description: "",
};

export function VehiclesManager({ vehicles }: { vehicles: Vehicle[] }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  }

  function openEdit(v: Vehicle) {
    setEditingId(v.id);
    setForm({
      brand: v.brand,
      model: v.model,
      version: v.version,
      year_fab: v.year_fab,
      year_model: v.year_model,
      price: Number(v.price),
      cost_price: Number(v.cost_price),
      km: v.km,
      fuel: v.fuel,
      transmission: v.transmission,
      color: v.color,
      status: v.status,
      image_url: v.image_url,
      description: v.description,
    });
    setOpen(true);
  }

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!form.brand.trim() || !form.model.trim()) throw new Error("Marca e modelo são obrigatórios.");
      if (form.price < 0 || form.cost_price < 0 || form.km < 0) {
        throw new Error("Valores numéricos não podem ser negativos.");
      }
      if (editingId) {
        const { error } = await supabase.from("vehicles").update(form).eq("id", editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("vehicles").insert(form);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success(editingId ? "Veículo atualizado." : "Veículo adicionado ao estoque.");
      setOpen(false);
      void qc.invalidateQueries({ queryKey: ["vehicles"] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Erro ao salvar veículo."),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("vehicles").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Veículo removido.");
      void qc.invalidateQueries({ queryKey: ["vehicles"] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Erro ao remover."),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold uppercase">Gestão de Estoque ({vehicles.length})</h2>
        <Button size="sm" onClick={openNew}>
          <Plus className="mr-1.5 h-4 w-4" />
          Novo Veículo
        </Button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Veículo</th>
              <th className="px-4 py-3">Ano / KM</th>
              <th className="px-4 py-3">Custo</th>
              <th className="px-4 py-3">Venda</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {vehicles.map((v) => (
              <tr key={v.id} className="hover:bg-muted/20">
                <td className="px-4 py-3">
                  <p className="font-semibold text-foreground">{v.brand} {v.model}</p>
                  <p className="text-xs text-muted-foreground">{v.version}</p>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {v.year_fab}/{v.year_model} · {formatKm(v.km)}
                </td>
                <td className="px-4 py-3 text-muted-foreground">{formatBRL(v.cost_price)}</td>
                <td className="px-4 py-3 font-semibold text-primary">{formatBRL(v.price)}</td>
                <td className="px-4 py-3">
                  <Badge variant={v.status === "available" ? "default" : "secondary"}>
                    {VEHICLE_STATUS_LABELS[v.status] ?? v.status}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => openEdit(v)} aria-label="Editar">
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteMutation.mutate(v.id)}
                      aria-label="Excluir"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl uppercase">
              {editingId ? "Editar Veículo" : "Cadastrar Veículo"}
            </DialogTitle>
          </DialogHeader>
          <form
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              saveMutation.mutate();
            }}
          >
            <div>
              <Label>Marca</Label>
              <Input required value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
            </div>
            <div>
              <Label>Modelo</Label>
              <Input required value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Label>Versão</Label>
              <Input value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} />
            </div>
            <div>
              <Label>Ano Modelo</Label>
              <Input
                type="number"
                required
                value={form.year_model}
                onChange={(e) => setForm({ ...form, year_model: Number(e.target.value), year_fab: Number(e.target.value) })}
              />
            </div>
            <div>
              <Label>Quilometragem</Label>
              <Input type="number" min={0} value={form.km} onChange={(e) => setForm({ ...form, km: Number(e.target.value) })} />
            </div>
            <div>
              <Label>Preço de Custo (R$)</Label>
              <Input type="number" min={0} step="0.01" value={form.cost_price} onChange={(e) => setForm({ ...form, cost_price: Number(e.target.value) })} />
            </div>
            <div>
              <Label>Preço de Venda (R$)</Label>
              <Input type="number" min={0} step="0.01" required value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
            </div>
            <div>
              <Label>Status</Label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="available">Disponível</option>
                <option value="reserved">Reservado</option>
                <option value="sold">Vendido</option>
              </select>
            </div>
            <div>
              <Label>Cor</Label>
              <Input value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Label>URL da Foto</Label>
              <Input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" className="w-full" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? "Salvando..." : "Salvar Veículo"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}