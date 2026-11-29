import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Plus, Minus, ShoppingBag, Sparkles, Wine } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { formatBRL, PUB_CATEGORY_LABELS } from "@/lib/format";
import drinksImg from "@/assets/pub-drinks-signature.jpg";

export const Route = createFileRoute("/pub")({
  head: () => ({
    meta: [
      { title: "Pub & Cardápio — Espaço Veicoli Porto Alegre" },
      {
        name: "description",
        content: "Cardápio digital do Pub Espaço Veicoli: drinks autorais com temática automotiva, chopps artesanais e gastronomia de garagem.",
      },
      { property: "og:title", content: "Pub & Cardápio — Espaço Veicoli" },
      { property: "og:description", content: "Drinks autorais temáticos automotivos e pedidos na mesa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PubPage,
});

type PubItem = Tables<"pub_items">;

interface CartLine {
  item: PubItem;
  qty: number;
}

const CATEGORIES = [
  "all",
  "drink_autoral",
  "chopp_cerveja",
  "sem_alcool",
  "burguer_prato",
  "petisco",
] as const;

function PubPage() {
  const [category, setCategory] = useState<string>("all");
  const [cart, setCart] = useState<Record<string, CartLine>>({});
  const [customerName, setCustomerName] = useState("");
  const [tableNumber, setTableNumber] = useState("Mesa 01");
  const [notes, setNotes] = useState("");

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["pub_items", "public"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pub_items")
        .select("*")
        .eq("available", true)
        .order("featured", { ascending: false })
        .order("name", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const filtered = useMemo(() => {
    if (category === "all") return items;
    return items.filter((i) => i.category === category);
  }, [items, category]);

  const cartLines = Object.values(cart);
  const cartTotal = cartLines.reduce((sum, l) => sum + Number(l.item.price) * l.qty, 0);

  function adjustQty(item: PubItem, delta: number) {
    setCart((prev) => {
      const current = prev[item.id]?.qty ?? 0;
      const next = current + delta;
      const copy = { ...prev };
      if (next <= 0) {
        delete copy[item.id];
      } else {
        copy[item.id] = { item, qty: next };
      }
      return copy;
    });
  }

  const orderMutation = useMutation({
    mutationFn: async () => {
      if (cartLines.length === 0) throw new Error("Adicione pelo menos um item ao pedido.");
      if (!customerName.trim()) throw new Error("Informe seu nome para identificar o pedido.");
      const payloadItems = cartLines.map((l) => ({
        id: l.item.id,
        name: l.item.name,
        qty: l.qty,
        unit_price: Number(l.item.price),
      }));
      const { error } = await supabase.from("pub_orders").insert({
        customer_name: customerName.trim(),
        table_number: tableNumber.trim() || "Balcão",
        total_amount: cartTotal,
        notes: notes.trim(),
        items: payloadItems,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Pedido enviado para o bar! Acompanhe pela sua mesa.");
      setCart({});
      setNotes("");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Erro ao enviar pedido.");
    },
  });

  return (
    <div>
      <section className="relative overflow-hidden border-b border-border">
        <img
          src={drinksImg}
          alt="Drinks autorais do Pub Espaço Veicoli"
          width={1200}
          height={912}
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-background/60" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <Badge className="mb-3 bg-pub-amber/15 text-pub-amber hover:bg-pub-amber/20">
            <Wine className="mr-1.5 h-3.5 w-3.5" />
            Inauguração Pub Espaço Veicoli
          </Badge>
          <h1 className="font-display text-5xl font-extrabold uppercase tracking-tight sm:text-6xl">
            Cardápio da Garagem
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Drinks reais com apresentação inspirada no universo automotivo, chopps artesanais e petiscos. Cardápio inicial editável a qualquer momento no painel ERP.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_360px]">
        <div>
          <div className="mb-6 flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <Button
                key={cat}
                size="sm"
                variant={category === cat ? "default" : "outline"}
                onClick={() => setCategory(cat)}
              >
                {cat === "all" ? "Tudo" : PUB_CATEGORY_LABELS[cat]}
              </Button>
            ))}
          </div>

          {isLoading ? (
            <p className="py-10 text-muted-foreground">Carregando cardápio...</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filtered.map((item) => {
                const qty = cart[item.id]?.qty ?? 0;
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-lg border border-border bg-card p-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="font-display text-2xl font-bold uppercase text-foreground">
                          {item.name}
                        </h2>
                        <span className="shrink-0 font-display text-xl font-bold text-pub-amber">
                          {formatBRL(item.price)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-muted-foreground">{item.description}</p>
                      {item.garnish_note && (
                        <p className="mt-2 flex items-start gap-1.5 rounded bg-muted/60 px-2.5 py-1.5 text-xs text-pub-amber">
                          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>{item.garnish_note}</span>
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                      <span className="text-xs text-muted-foreground">
                        {PUB_CATEGORY_LABELS[item.category] ?? item.category}
                      </span>
                      {qty === 0 ? (
                        <Button size="sm" variant="secondary" onClick={() => adjustQty(item, 1)}>
                          <Plus className="mr-1 h-3.5 w-3.5" />
                          Adicionar
                        </Button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Button
                            size="icon"
                            variant="outline"
                            className="h-7 w-7"
                            onClick={() => adjustQty(item, -1)}
                            aria-label="Remover um"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </Button>
                          <span className="w-5 text-center text-sm font-semibold">{qty}</span>
                          <Button
                            size="icon"
                            variant="default"
                            className="h-7 w-7"
                            onClick={() => adjustQty(item, 1)}
                            aria-label="Adicionar mais um"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Order Cart Sidebar */}
        <aside className="h-fit rounded-lg border border-border bg-card p-5 lg:sticky lg:top-20">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold uppercase">
              <ShoppingBag className="h-5 w-5 text-pub-amber" />
              Seu Pedido
            </h2>
            <Badge variant="secondary">{cartLines.reduce((s, l) => s + l.qty, 0)} itens</Badge>
          </div>

          {cartLines.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Escolha drinks e pratos ao lado para montar seu pedido na mesa.
            </p>
          ) : (
            <ul className="divide-y divide-border py-2">
              {cartLines.map(({ item, qty }) => (
                <li key={item.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <p className="font-medium text-foreground">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {qty} × {formatBRL(item.price)}
                    </p>
                  </div>
                  <span className="font-semibold text-pub-amber">
                    {formatBRL(Number(item.price) * qty)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-2 flex items-baseline justify-between border-t border-border pt-3">
            <span className="text-sm font-medium text-muted-foreground">Total</span>
            <span className="font-display text-3xl font-bold text-pub-amber">
              {formatBRL(cartTotal)}
            </span>
          </div>

          <form
            className="mt-4 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              orderMutation.mutate();
            }}
          >
            <div>
              <Label htmlFor="pub-name">Seu nome</Label>
              <Input
                id="pub-name"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ex: Carlos"
              />
            </div>
            <div>
              <Label htmlFor="pub-table">Mesa ou Balcão</Label>
              <Input
                id="pub-table"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                placeholder="Mesa 01, Balcão, Lounge..."
              />
            </div>
            <div>
              <Label htmlFor="pub-notes">Observações (opcional)</Label>
              <Textarea
                id="pub-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: ponto da carne ao ponto, sem gelo..."
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-pub-amber text-pub-amber-foreground hover:bg-pub-amber/90"
              disabled={cartLines.length === 0 || orderMutation.isPending}
            >
              {orderMutation.isPending ? "Enviando..." : "Enviar Pedido para o Bar"}
            </Button>
          </form>
        </aside>
      </div>
    </div>
  );
}