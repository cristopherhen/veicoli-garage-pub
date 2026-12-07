import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Car, CheckCircle2, Cog, Fuel, Gauge } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatBRL, formatKm, VEHICLE_STATUS_LABELS } from "@/lib/format";
import {
  whatsappLink,
  vehicleWhatsAppMessage,
  WHATSAPP_DISPLAY,
} from "@/lib/whatsapp";
import { WhatsAppGlyph } from "@/components/WhatsAppGlyph";

type Vehicle = Tables<"vehicles">;

export const Route = createFileRoute("/estoque/$id")({
  loader: async ({ params }) => {
    const { data: vehicle } = await supabase
      .from("vehicles")
      .select("*")
      .eq("id", params.id)
      .maybeSingle();

    if (!vehicle) {
      return { vehicle: null as Vehicle | null, related: [] as Vehicle[] };
    }

    const { data: sameBrand = [] } = await supabase
      .from("vehicles")
      .select("*")
      .in("status", ["available", "reserved"])
      .neq("id", vehicle.id)
      .eq("brand", vehicle.brand)
      .order("created_at", { ascending: false })
      .limit(3);

    let related = sameBrand ?? [];
    if (related.length < 3) {
      let othersQuery = supabase
        .from("vehicles")
        .select("*")
        .in("status", ["available", "reserved"])
        .neq("id", vehicle.id);
      if (related.length > 0) {
        othersQuery = othersQuery.not(
          "id",
          "in",
          `(${related.map((v) => v.id).join(",")})`,
        );
      }
      const { data: others = [] } = await othersQuery
        .order("created_at", { ascending: false })
        .limit(3 - related.length);
      related = [...related, ...(others ?? [])];
    }

    return { vehicle, related };
  },
  head: ({ loaderData }) => {
    const vehicle = loaderData?.vehicle;
    const title = vehicle
      ? `${vehicle.brand} ${vehicle.model} ${vehicle.year_model} — Espaço Veicoli`
      : "Veículo não encontrado — Espaço Veicoli";
    const description = vehicle
      ? `${vehicle.brand} ${vehicle.model} ${vehicle.version} ${vehicle.year_fab}/${vehicle.year_model} · ${formatKm(vehicle.km)} · ${formatBRL(vehicle.price)} · Espaço Veicoli, Rua Paulo Setúbal, 36, Porto Alegre.`
      : "Veículo não encontrado no estoque do Espaço Veicoli.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(vehicle?.image_url
          ? [{ property: "og:image", content: vehicle.image_url }]
          : []),
      ],
    };
  },
  component: VehiclePage,
});

function VehiclePage() {
  const { vehicle, related } = Route.useLoaderData();

  if (!vehicle) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6">
        <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight">
          Veículo não encontrado
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Este veículo pode ter sido vendido ou removido do estoque.
        </p>
        <Button asChild className="mt-6">
          <Link to="/estoque">Ver todo o estoque</Link>
        </Button>
      </div>
    );
  }

  const isSold = vehicle.status === "sold";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Button asChild variant="ghost" size="sm" className="mb-6 gap-1.5">
        <Link to="/estoque">
          <ArrowLeft className="h-4 w-4" />
          Voltar ao estoque
        </Link>
      </Button>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-border bg-muted">
          {vehicle.image_url ? (
            <img
              src={vehicle.image_url}
              alt={`${vehicle.brand} ${vehicle.model}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <Car className="h-16 w-16" />
            </div>
          )}
          <Badge
            variant={vehicle.status === "reserved" ? "secondary" : "default"}
            className="absolute right-3 top-3"
          >
            {VEHICLE_STATUS_LABELS[vehicle.status] ?? vehicle.status}
          </Badge>
        </div>

        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {vehicle.brand} · {vehicle.year_fab}/{vehicle.year_model} · {vehicle.color}
          </span>
          <h1 className="mt-1 font-display text-4xl font-extrabold uppercase tracking-tight text-foreground sm:text-5xl">
            {vehicle.model}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{vehicle.version}</p>

          <p className="mt-6 font-display text-4xl font-bold text-primary">
            {formatBRL(vehicle.price)}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-2 border-y border-border py-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Gauge className="h-4 w-4 text-primary" />
              {formatKm(vehicle.km)}
            </span>
            <span className="flex items-center gap-1.5">
              <Cog className="h-4 w-4 text-primary" />
              {vehicle.transmission}
            </span>
            <span className="flex items-center gap-1.5">
              <Fuel className="h-4 w-4 text-primary" />
              {vehicle.fuel}
            </span>
          </div>

          {vehicle.description && (
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              {vehicle.description}
            </p>
          )}

          {vehicle.optionals.length > 0 && (
            <div className="mt-6">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Opcionais
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {vehicle.optionals.map((opt) => (
                  <Badge key={opt} variant="secondary" className="gap-1 font-normal">
                    <CheckCircle2 className="h-3 w-3 text-primary" />
                    {opt}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 space-y-3 border-t border-border pt-5">
            {isSold ? (
              <p className="text-sm text-muted-foreground">
                Este veículo já foi vendido. Veja outros veículos parecidos abaixo.
              </p>
            ) : (
              <>
                <h2 className="font-display text-xl font-bold uppercase">
                  Agendar Visita ou Enviar Proposta
                </h2>
                <p className="text-sm text-muted-foreground">
                  Fale direto com a loja no WhatsApp: a mensagem já sai com este veículo identificado.
                </p>
                <Button
                  asChild
                  className="w-full bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp/90"
                >
                  <a
                    href={whatsappLink(
                      vehicleWhatsAppMessage({
                        brand: vehicle.brand,
                        model: vehicle.model,
                        year_model: vehicle.year_model,
                        price: vehicle.price,
                        formattedPrice: formatBRL(vehicle.price),
                      }),
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <WhatsAppGlyph className="mr-2 h-4 w-4" />
                    Enviar Proposta pelo WhatsApp
                  </a>
                </Button>
                <p className="text-xs text-muted-foreground">
                  Rua Paulo Setúbal, 36 — Porto Alegre · {WHATSAPP_DISPLAY}
                  {vehicle.plate_end ? ` · Final placa ${vehicle.plate_end}` : ""}
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-3xl font-bold uppercase tracking-tight">
            Veículos parecidos
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((v) => (
              <Link
                key={v.id}
                to="/estoque/$id"
                params={{ id: v.id }}
                className="group overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary/60"
              >
                <div className="aspect-[16/10] overflow-hidden bg-muted">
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
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {v.brand} · {v.year_fab}/{v.year_model}
                  </span>
                  <h3 className="mt-1 font-display text-2xl font-bold uppercase text-foreground">
                    {v.model}
                  </h3>
                  <div className="mt-3 flex items-baseline justify-between border-t border-border pt-3">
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
      )}
    </div>
  );
}
