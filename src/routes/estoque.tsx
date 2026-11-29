import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Car, Fuel, Gauge, Cog, Search, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatBRL, formatKm, VEHICLE_STATUS_LABELS } from "@/lib/format";

export const Route = createFileRoute("/estoque")({
  head: () => ({
    meta: [
      { title: "Estoque de Veículos — Espaço Veicoli Porto Alegre" },
      {
        name: "description",
        content: "Confira o estoque atualizado de veículos seminovos e clássicos do Espaço Veicoli na Rua Paulo Setúbal, 36.",
      },
      { property: "og:title", content: "Estoque de Veículos — Espaço Veicoli" },
      { property: "og:description", content: "Veículos revisados e selecionados em Porto Alegre." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EstoquePage,
});

type Vehicle = Tables<"vehicles">;

function EstoquePage() {
  const [query, setQuery] = useState("");
  const [brandFilter, setBrandFilter] = useState("all");
  const [selected, setSelected] = useState<Vehicle | null>(null);
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadMessage, setLeadMessage] = useState("");

  const { data: vehicles = [], isLoading } = useQuery({
    queryKey: ["vehicles", "public"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("vehicles")
        .select("*")
        .in("status", ["available", "reserved"])
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const brands = useMemo(() => {
    return Array.from(new Set(vehicles.map((v) => v.brand))).sort();
  }, [vehicles]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (brandFilter !== "all" && v.brand !== brandFilter) return false;
      if (!q) return true;
      return `${v.brand} ${v.model} ${v.version} ${v.color} ${v.year_model}`
        .toLowerCase()
        .includes(q);
    });
  }, [vehicles, query, brandFilter]);

  const leadMutation = useMutation({
    mutationFn: async () => {
      if (!selected) return;
      if (!leadName.trim() || !leadPhone.trim()) {
        throw new Error("Informe seu nome e telefone/WhatsApp.");
      }
      const { error } = await supabase.from("vehicle_leads").insert({
        vehicle_id: selected.id,
        vehicle_label: `${selected.brand} ${selected.model} ${selected.year_model}`,
        customer_name: leadName.trim(),
        phone: leadPhone.trim(),
        message: leadMessage.trim(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Interesse registrado! Nossa equipe entrará em contato.");
      setLeadName("");
      setLeadPhone("");
      setLeadMessage("");
      setSelected(null);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Erro ao enviar interesse.");
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="font-display text-5xl font-extrabold uppercase tracking-tight">
          Estoque de Veículos
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {vehicles.length} veículos no showroom · Rua Paulo Setúbal, 36 — Porto Alegre
        </p>
      </div>

      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por marca, modelo, ano ou cor..."
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={brandFilter === "all" ? "default" : "outline"}
            onClick={() => setBrandFilter("all")}
          >
            Todas
          </Button>
          {brands.map((b) => (
            <Button
              key={b}
              size="sm"
              variant={brandFilter === b ? "default" : "outline"}
              onClick={() => setBrandFilter(b)}
            >
              {b}
            </Button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <p className="py-12 text-center text-muted-foreground">Carregando estoque...</p>
      ) : filtered.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          Nenhum veículo encontrado com esse filtro.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((v) => (
            <article
              key={v.id}
              className="flex flex-col overflow-hidden rounded-lg border border-border bg-card"
            >
              <div className="relative aspect-[16/10] bg-muted">
                {v.image_url ? (
                  <img
                    src={v.image_url}
                    alt={`${v.brand} ${v.model}`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    <Car className="h-12 w-12" />
                  </div>
                )}
                <Badge
                  variant={v.status === "reserved" ? "secondary" : "default"}
                  className="absolute right-3 top-3"
                >
                  {VEHICLE_STATUS_LABELS[v.status] ?? v.status}
                </Badge>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {v.brand} · {v.year_fab}/{v.year_model} · {v.color}
                </span>
                <h2 className="mt-1 font-display text-2xl font-bold uppercase text-foreground">
                  {v.model}
                </h2>
                <p className="text-sm text-muted-foreground">{v.version}</p>

                <div className="mt-4 grid grid-cols-3 gap-2 border-y border-border py-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Gauge className="h-3.5 w-3.5 text-primary" />
                    {formatKm(v.km)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Cog className="h-3.5 w-3.5 text-primary" />
                    {v.transmission}
                  </span>
                  <span className="flex items-center gap-1">
                    <Fuel className="h-3.5 w-3.5 text-primary" />
                    {v.fuel}
                  </span>
                </div>

                <div className="mt-auto flex items-center justify-between pt-4">
                  <span className="font-display text-3xl font-bold text-primary">
                    {formatBRL(v.price)}
                  </span>
                  <Button size="sm" onClick={() => setSelected(v)}>
                    Detalhes & Proposta
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-3xl uppercase">
                  {selected.brand} {selected.model} ({selected.year_fab}/{selected.year_model})
                </DialogTitle>
                <DialogDescription>
                  {selected.version} · {formatKm(selected.km)} · {selected.transmission} · {selected.fuel}
                </DialogDescription>
              </DialogHeader>

              {selected.image_url && (
                <img
                  src={selected.image_url}
                  alt={`${selected.brand} ${selected.model}`}
                  className="aspect-[16/9] w-full rounded-md object-cover"
                />
              )}

              <div className="flex items-baseline justify-between">
                <span className="font-display text-3xl font-bold text-primary">
                  {formatBRL(selected.price)}
                </span>
                <span className="text-xs text-muted-foreground">
                  Cor: {selected.color} {selected.plate_end ? `· Final placa ${selected.plate_end}` : ""}
                </span>
              </div>

              {selected.description && (
                <p className="text-sm text-muted-foreground">{selected.description}</p>
              )}

              {selected.optionals.length > 0 && (
                <div>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Opcionais
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {selected.optionals.map((opt) => (
                      <Badge key={opt} variant="secondary" className="gap-1 font-normal">
                        <CheckCircle2 className="h-3 w-3 text-primary" />
                        {opt}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <form
                className="mt-2 space-y-3 border-t border-border pt-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  leadMutation.mutate();
                }}
              >
                <h3 className="font-display text-xl font-bold uppercase">
                  Agendar Visita ou Enviar Proposta
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="lead-name">Seu nome</Label>
                    <Input
                      id="lead-name"
                      required
                      value={leadName}
                      onChange={(e) => setLeadName(e.target.value)}
                      placeholder="Ex: João Silva"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lead-phone">WhatsApp / Telefone</Label>
                    <Input
                      id="lead-phone"
                      required
                      value={leadPhone}
                      onChange={(e) => setLeadPhone(e.target.value)}
                      placeholder="(51) 99999-9999"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="lead-msg">Mensagem (opcional)</Label>
                  <Textarea
                    id="lead-msg"
                    rows={2}
                    value={leadMessage}
                    onChange={(e) => setLeadMessage(e.target.value)}
                    placeholder="Tenho carro na troca, quero agendar visita e conhecer o pub..."
                  />
                </div>
                <Button type="submit" className="w-full" disabled={leadMutation.isPending}>
                  {leadMutation.isPending ? "Enviando..." : "Enviar Interesse"}
                </Button>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}