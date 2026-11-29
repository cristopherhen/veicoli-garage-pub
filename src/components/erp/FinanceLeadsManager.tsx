import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { formatBRL } from "@/lib/format";

type Transaction = Tables<"erp_transactions">;
type Lead = Tables<"vehicle_leads">;

export function FinanceLeadsManager({
  transactions,
  leads,
}: {
  transactions: Transaction[];
  leads: Lead[];
}) {
  const qc = useQueryClient();
  const [type, setType] = useState<"income" | "expense">("income");
  const [category, setCategory] = useState("vehicle_sale");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");

  const addTx = useMutation({
    mutationFn: async () => {
      const num = Number(amount);
      if (!description.trim() || !Number.isFinite(num) || num <= 0) {
        throw new Error("Informe descrição e valor maior que zero.");
      }
      const { error } = await supabase.from("erp_transactions").insert({
        type,
        category,
        description: description.trim(),
        amount: num,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Lançamento registrado no ERP.");
      setDescription("");
      setAmount("");
      void qc.invalidateQueries({ queryKey: ["erp_transactions"] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Erro ao lançar."),
  });

  const updateLead = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("vehicle_leads").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Lead atualizado.");
      void qc.invalidateQueries({ queryKey: ["vehicle_leads"] });
    },
  });

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold uppercase">Fluxo de Caixa ERP</h2>
        <form
          className="grid gap-3 rounded-lg border border-border bg-card p-4 sm:grid-cols-5"
          onSubmit={(e) => {
            e.preventDefault();
            addTx.mutate();
          }}
        >
          <div>
            <Label>Tipo</Label>
            <select
              className="flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
              value={type}
              onChange={(e) => setType(e.target.value as "income" | "expense")}
            >
              <option value="income">Receita</option>
              <option value="expense">Despesa</option>
            </select>
          </div>
          <div>
            <Label>Categoria</Label>
            <select
              className="flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="vehicle_sale">Venda Veículo</option>
              <option value="vehicle_purchase">Compra Veículo</option>
              <option value="pub_order">Caixa Pub</option>
              <option value="maintenance">Manutenção</option>
              <option value="fixed_cost">Custo Fixo</option>
              <option value="other">Outros</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <Label>Descrição</Label>
            <Input
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex: Venda Corolla XEi / Insumos Bar"
            />
          </div>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <Label>Valor (R$)</Label>
              <Input
                type="number"
                min={0.01}
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <Button type="submit" size="icon" disabled={addTx.isPending} aria-label="Adicionar lançamento">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </form>

        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Data</th>
                <th className="px-4 py-3">Descrição</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3 text-right">Valor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {transactions.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{t.transaction_date}</td>
                  <td className="px-4 py-3">{t.description}</td>
                  <td className="px-4 py-3">
                    <Badge variant={t.type === "income" ? "default" : "secondary"}>
                      {t.type === "income" ? "Receita" : "Despesa"}
                    </Badge>
                  </td>
                  <td
                    className={`px-4 py-3 text-right font-semibold ${
                      t.type === "income" ? "text-emerald-400" : "text-primary"
                    }`}
                  >
                    {t.type === "income" ? "+" : "-"} {formatBRL(t.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold uppercase">Leads de Veículos ({leads.length})</h2>
        {leads.length === 0 ? (
          <p className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
            Nenhum interessado registrado ainda.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {leads.map((lead) => (
              <div key={lead.id} className="rounded-lg border border-border bg-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-foreground">{lead.customer_name}</p>
                    <p className="text-xs text-primary">{lead.phone}</p>
                    <p className="mt-1 text-xs font-medium text-muted-foreground">{lead.vehicle_label}</p>
                    {lead.message && <p className="mt-1 text-xs text-muted-foreground">{lead.message}</p>}
                  </div>
                  <select
                    className="h-8 rounded border border-input bg-background px-2 text-xs"
                    value={lead.status}
                    onChange={(e) => updateLead.mutate({ id: lead.id, status: e.target.value })}
                  >
                    <option value="new">Novo</option>
                    <option value="contacted">Contatado</option>
                    <option value="scheduled">Visita Agendada</option>
                    <option value="closed">Fechado</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}