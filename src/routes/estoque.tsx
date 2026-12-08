import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Car, Fuel, Gauge, Cog, Search, CheckCircle2, ArrowUpDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { formatBRL, formatKm, VEHICLE_STATUS_LABELS } from "@/lib/format";
import { whatsappLink, vehicleWhatsAppMessage, WHATSAPP_DISPLAY } from "@/lib/whatsapp";
import { WhatsAppGlyph } from "@/components/WhatsAppGlyph";
import { getVehiclePhotos } from "@/lib/vehicle-photos.functions";

export const Route = createFileRoute("/estoque")({
  head: () => ({
    meta: [
      { title: "Estoque de Veículos — Espaço Veicoli Porto Alegre" },
      {
        name: "description",
        content:
          "Confira o estoque atualizado de veículos seminovos e clássicos do Espaço Veicoli na Rua Paulo Setúbal, 36.",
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

type SortKey = "featured" | "price-desc" | "price-asc" | "year-desc" | "year-asc" | "km-asc";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Destaques primeiro" },
  { value: "price-desc", label: "Mais caros" },
  { value: "price-asc", label: "Mais baratos" },
  { value: "year-desc", label: "Mais novos" },
  { value: "year-asc", label: "Mais antigos" },
  { value: "km-asc", label: "Menor quilometragem" },
];

function EstoquePage() {
  const [query, setQuery] = useState("");
  const [brandFilter, setBrandFilter] = useState("all");
  const [sort, setSort] = useState<SortKey>("featured");
  const [selected, setSelected] = useState<Vehicle | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const fetchVehiclePhotos = useServerFn(getVehiclePhotos);

  // Fotos da galeria do anúncio no AutoCarro. A listagem só traz a capa;
  // as demais fotos são buscadas na página do anúncio quando o pop-up abre.
  const { data: galleryPhotos = [], isFetching: photosLoading } = useQuery({
    queryKey: ["vehicle-photos", selected?.source_url ?? null],
    queryFn: async () => {
      if (!selected?.source_url) return [];
      const result = await fetchVehiclePhotos({ data: { sourceUrl: selected.source_url } });
      return result.photos;
    },
    enabled: !!selected?.source_url,
    staleTime: 60 * 60 * 1000,
    retry: 1,
  });

  const displayPhotos =
    galleryPhotos.length > 0 ? galleryPhotos : selected?.image_url ? [selected.image_url] : [];
  const activePhoto = displayPhotos[Math.min(photoIndex, displayPhotos.length - 1)];

  useEffect(() => {
    setPhotoIndex(0);
  }, [selected?.id]);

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
    const result = vehicles.filter((v) => {
      if (brandFilter !== "all" && v.brand !== brandFilter) return false;
      if (!q) return true;
      return `${v.brand} ${v.model} ${v.version} ${v.color} ${v.year_model}`
        .toLowerCase()
        .includes(q);
    });
    return [...result].sort((a, b) => {
      switch (sort) {
        case "price-desc":
          return Number(b.price) - Number(a.price);
        case "price-asc":
          return Number(a.price) - Number(b.price);
        case "year-desc":
          return b.year_model - a.year_model || b.year_fab - a.year_fab;
        case "year-asc":
          return a.year_model - b.year_model || a.year_fab - b.year_fab;
        case "km-asc":
          return a.km - b.km;
        case "featured":
        default:
          return 0;
      }
    });
  }, [vehicles, query, brandFilter, sort]);

  const hasActiveFilters = query.trim() !== "" || brandFilter !== "all" || sort !== "featured";

  const clearFilters = () => {
    setQuery("");
    setBrandFilter("all");
    setSort("featured");
  };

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

      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Ordenar:</span>
          <Select value={sort} onValueChange={(value) => setSort(value as SortKey)}>
            <SelectTrigger className="w-56">
              <SelectValue placeholder="Ordenar por" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {hasActiveFilters && (
            <Button size="sm" variant="ghost" onClick={clearFilters}>
              Limpar filtros
            </Button>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          {filtered.length} {filtered.length === 1 ? "veículo encontrado" : "veículos encontrados"}
        </p>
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
              className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card"
            >
              <button
                type="button"
                onClick={() => setSelected(v)}
                aria-label={`Ver detalhes de ${v.brand} ${v.model}`}
                className="relative block aspect-[16/10] w-full cursor-pointer overflow-hidden bg-muted p-0 text-left focus-visible:outline-2 focus-visible:outline-primary"
              >
                {v.image_url ? (
                  <img
                    src={v.image_url}
                    alt={`${v.brand} ${v.model}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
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
              </button>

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
                  {selected.version} · {formatKm(selected.km)} · {selected.transmission} ·{" "}
                  {selected.fuel}
                </DialogDescription>
              </DialogHeader>

              {activePhoto && (
                <div>
                  <div className="relative">
                    <img
                      src={activePhoto}
                      alt={`${selected.brand} ${selected.model}`}
                      className="aspect-[16/9] w-full rounded-md object-cover"
                    />
                    {displayPhotos.length > 1 && (
                      <span className="absolute bottom-3 right-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-medium text-white">
                        Foto {Math.min(photoIndex, displayPhotos.length - 1) + 1} de{" "}
                        {displayPhotos.length}
                      </span>
                    )}
                  </div>
                  {displayPhotos.length > 1 && (
                    <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
                      {displayPhotos.map((photo, index) => (
                        <button
                          key={photo}
                          type="button"
                          onClick={() => setPhotoIndex(index)}
                          aria-label={`Ver foto ${index + 1}`}
                          className={`h-16 w-24 shrink-0 overflow-hidden rounded-md border-2 transition ${
                            index === Math.min(photoIndex, displayPhotos.length - 1)
                              ? "border-primary"
                              : "border-transparent opacity-70 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={photo}
                            alt={`${selected.brand} ${selected.model} — foto ${index + 1}`}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                  {photosLoading && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Carregando as outras fotos...
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-baseline justify-between">
                <span className="font-display text-3xl font-bold text-primary">
                  {formatBRL(selected.price)}
                </span>
                <span className="text-xs text-muted-foreground">
                  Cor: {selected.color}{" "}
                  {selected.plate_end ? `· Final placa ${selected.plate_end}` : ""}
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

              <div className="mt-2 space-y-3 border-t border-border pt-4">
                <h3 className="font-display text-xl font-bold uppercase">
                  Agendar Visita ou Enviar Proposta
                </h3>
                <p className="text-sm text-muted-foreground">
                  Fale direto com a loja no WhatsApp: a mensagem já sai com este veículo
                  identificado.
                </p>
                <Button
                  asChild
                  className="w-full bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp/90"
                >
                  <a
                    href={whatsappLink(
                      vehicleWhatsAppMessage({
                        brand: selected.brand,
                        model: selected.model,
                        year_model: selected.year_model,
                        price: selected.price,
                        formattedPrice: formatBRL(selected.price),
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
                </p>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
