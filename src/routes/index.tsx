import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, MapPin, Phone, Wine, Car, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatBRL, formatKm } from "@/lib/format";
import heroImg from "@/assets/hero-showroom-pub.jpg";
import drinksImg from "@/assets/pub-drinks-signature.jpg";
import foodImg from "@/assets/pub-food-garage.jpg";
import { GoogleReviews } from "@/components/GoogleReviews";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Espaço Veicoli & Pub — Concessionária e Pub em Porto Alegre" },
      {
        name: "description",
        content:
          "Espaço Veicoli em Porto Alegre: estoque selecionado de veículos seminovos e clássicos, agora com pub autoral na Rua Paulo Setúbal, 36.",
      },
      { property: "og:title", content: "Espaço Veicoli & Pub — Porto Alegre" },
      {
        property: "og:description",
        content: "Concessionária de veículos e pub autoral no Passo d'Areia, Porto Alegre.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { data: featuredVehicles = [] } = useQuery({
    queryKey: ["vehicles", "featured"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("vehicles")
        .select("*")
        .in("status", ["available", "reserved"])
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(4);
      if (error) throw error;
      return data;
    },
  });

  const { data: signatureDrinks = [] } = useQuery({
    queryKey: ["pub_items", "featured"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pub_items")
        .select("*")
        .eq("available", true)
        .eq("featured", true)
        .order("created_at", { ascending: true })
        .limit(4);
      if (error) throw error;
      return data;
    },
  });

  return (
    <div>
      {/* Full-bleed Hero */}
      <section className="relative flex min-h-[78vh] items-end overflow-hidden border-b border-border">
        <img
          src={heroImg}
          alt="Showroom Espaço Veicoli integrado ao Pub em Porto Alegre"
          width={1920}
          height={1088}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/25" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:pb-20">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            Rua Paulo Setúbal, 36 · Passo d&apos;Areia · Porto Alegre
          </p>
          <h1 className="max-w-3xl font-display text-6xl font-extrabold uppercase leading-[0.95] tracking-tight text-foreground sm:text-7xl lg:text-8xl">
            Carros de destaque. <span className="text-pub-amber">Agora com Pub.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
            A curadoria automotiva do Espaço Veicoli encontra a coquetelaria autoral e a gastronomia de garagem no mesmo endereço.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="gap-2 font-semibold">
              <Link to="/estoque">
                <Car className="h-4 w-4" />
                Ver Estoque
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="gap-2 border-pub-amber/50 text-pub-amber hover:bg-pub-amber/15 hover:text-pub-amber"
            >
              <Link to="/pub">
                <Wine className="h-4 w-4" />
                Cardápio do Pub
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Vehicles Band */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-4xl font-bold uppercase tracking-tight text-foreground sm:text-5xl">
              Estoque em Destaque
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Seminovos revisados e clássicos selecionados — pra você que busca mais.
            </p>
          </div>
          <Button asChild variant="ghost" className="gap-1.5 text-primary hover:text-primary">
            <Link to="/estoque">
              Ver todos os veículos
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredVehicles.map((v) => (
            <Link
              key={v.id}
              to="/estoque"
              className="group overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary/60"
            >
              <div className="aspect-[4/3] overflow-hidden bg-muted">
                {v.image_url ? (
                  <img
                    src={v.image_url}
                    alt={`${v.brand} ${v.model}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    <Car className="h-10 w-10" />
                  </div>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {v.brand} · {v.year_fab}/{v.year_model}
                  </span>
                  {v.status === "reserved" && (
                    <Badge variant="secondary" className="text-xs">
                      Reservado
                    </Badge>
                  )}
                </div>
                <h3 className="mt-1 font-display text-2xl font-bold uppercase text-foreground">
                  {v.model}
                </h3>
                <p className="truncate text-xs text-muted-foreground">{v.version}</p>
                <div className="mt-4 flex items-baseline justify-between border-t border-border pt-3">
                  <span className="font-display text-2xl font-bold text-primary">
                    {formatBRL(v.price)}
                  </span>
                  <span className="text-xs text-muted-foreground">{formatKm(v.km)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* New Pub Inauguration Band */}
      <section className="border-y border-border bg-card/50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div className="space-y-5">
              <Badge className="bg-pub-amber/15 text-pub-amber hover:bg-pub-amber/20">
                Novidade no Espaço Veicoli
              </Badge>
              <h2 className="font-display text-4xl font-bold uppercase leading-none text-foreground sm:text-5xl">
                O Pub da Garagem está chegando
              </h2>
              <p className="text-muted-foreground">
                Venha conhecer seu próximo veículo sem pressa: drinks autorais com referências do mundo automotivo, chopps gaúchos e burguers na chapa, com pedido direto pelo cardápio digital.
              </p>

              <div className="grid gap-3 pt-2 sm:grid-cols-2">
                {signatureDrinks.map((item) => (
                  <div key={item.id} className="rounded-md border border-border bg-background/80 p-3.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-lg font-bold uppercase text-foreground">
                        {item.name}
                      </h3>
                      <span className="text-sm font-semibold text-pub-amber">
                        {formatBRL(item.price)}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {item.garnish_note || item.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <Button
                  asChild
                  size="lg"
                  className="bg-pub-amber text-pub-amber-foreground hover:bg-pub-amber/90"
                >
                  <Link to="/pub">Abrir Cardápio & Fazer Pedido</Link>
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <img
                src={drinksImg}
                alt="Drinks autorais temáticos automotivos do Pub Espaço Veicoli"
                width={1200}
                height={912}
                loading="lazy"
                className="h-72 w-full rounded-lg border border-border object-cover sm:h-80"
              />
              <img
                src={foodImg}
                alt="Smash burger artesanal na frigideira de ferro do Pub Espaço Veicoli"
                width={1200}
                height={912}
                loading="lazy"
                className="mt-6 h-72 w-full rounded-lg border border-border object-cover sm:h-80"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Location & Visit Band */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="flex items-start gap-3">
            <MapPin className="mt-1 h-5 w-5 shrink-0 text-primary" />
            <div>
              <h3 className="font-display text-xl font-bold uppercase">Localização</h3>
              <p className="text-sm text-muted-foreground">
                Rua Paulo Setúbal, 36 — Passo d&apos;Areia, Porto Alegre/RS
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="mt-1 h-5 w-5 shrink-0 text-pub-amber" />
            <div>
              <h3 className="font-display text-xl font-bold uppercase">Funcionamento</h3>
              <p className="text-sm text-muted-foreground">
                Loja: Seg–Sex 08h30–18h30 · Sáb 09h–13h · Pub: Qui–Sáb 17h–23h30
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="mt-1 h-5 w-5 shrink-0 text-primary" />
            <div>
              <h3 className="font-display text-xl font-bold uppercase">Atendimento</h3>
              <p className="text-sm text-muted-foreground">
                (51) 3015-9468 · WhatsApp
              </p>
            </div>
          </div>
        </div>
      </section>
      <GoogleReviews />
      <p className="mx-auto max-w-7xl px-4 pb-10 text-center text-sm text-muted-foreground sm:px-6">
        Site criado por Cristopher Henrique
      </p>
    </div>
  );
}
