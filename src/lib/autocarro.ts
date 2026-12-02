import { z } from "zod";

export const AUTOCARRO_STOCK_URL = "https://m.autocarro.com.br/espacoveicoli";
export const AUTOCARRO_SOURCE = "autocarro";

const labelSchema = z.object({ label: z.string() }).passthrough();

const offerSchema = z
  .object({
    offerId: z.coerce.number().int().positive(),
    brand: z.string().min(1).max(80),
    model: z.string().min(1).max(120),
    version: z.string().max(240).default(""),
    km: z.coerce.string().max(40),
    fuel: z.string().max(60).default(""),
    gear: z.string().max(80).default(""),
    color: z.string().max(60).default(""),
    yearManufacture: z.coerce.number().int().min(1900).max(2200),
    yearModel: z.coerce.number().int().min(1900).max(2200),
    price: z.coerce.number().nonnegative().max(100_000_000),
    link: z.string().url(),
    photoCover: z.string().max(2_000).default(""),
    description: z.string().max(30_000).default(""),
    plate: z.string().max(30).default(""),
    options: z.array(labelSchema).max(150).default([]),
    addons: z.array(labelSchema).max(50).default([]),
  })
  .passthrough();

const inventorySchema = z.object({
  props: z.object({
    pageProps: z.object({
      reseler: z.object({ lastUpdate: z.string().max(30).optional() }).passthrough().optional(),
      offers: z.array(offerSchema).max(500),
    }),
  }),
});

export interface AutoCarroVehicle {
  externalId: string;
  brand: string;
  model: string;
  version: string;
  yearFab: number;
  yearModel: number;
  price: number;
  km: number;
  fuel: string;
  transmission: string;
  color: string;
  imageUrl: string;
  description: string;
  plateEnd: string | null;
  optionals: string[];
  sourceUrl: string;
}

export interface AutoCarroInventory {
  vehicles: AutoCarroVehicle[];
  sourceLastUpdate: string | null;
}

export interface VehicleSyncIdentity {
  id: string;
  source: string;
  external_id: string | null;
  image_url: string;
  brand: string;
  model: string;
  year_model: number;
  status: string;
}

function displayWords(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase("pt-BR")
    .replace(/(^|\s)([\p{L}])/gu, (_, prefix: string, letter: string) => `${prefix}${letter.toLocaleUpperCase("pt-BR")}`);
}

function displayBrand(value: string): string {
  const brand = value.trim().toLocaleUpperCase("pt-BR");
  return new Set(["BMW", "BYD", "GWM", "JAC", "KIA", "RAM", "VW"]).has(brand)
    ? brand
    : displayWords(brand);
}

function displayModel(value: string): string {
  return value
    .trim()
    .split(/\s+/)
    .map((token) => (/\d|^[A-Z]+(?:-[A-Z0-9]+)+$/.test(token) ? token : displayWords(token)))
    .join(" ");
}

function normalizeIdentity(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toLocaleLowerCase("pt-BR");
}

function validImageUrl(value: string): string {
  if (!value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.endsWith("autocarro.com.br") ? url.toString() : "";
  } catch {
    return "";
  }
}

function validOfferUrl(value: string): string {
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    url.hostname !== "m.autocarro.com.br" ||
    !url.pathname.startsWith("/espacoveicoli/anuncio/")
  ) {
    throw new Error("O AutoCarro retornou um endereço de anúncio inesperado.");
  }
  return url.toString();
}

function parseKm(value: string): number {
  const km = Number(value.replace(/[^\d]/g, ""));
  if (!Number.isSafeInteger(km) || km < 0 || km > 10_000_000) {
    throw new Error("O AutoCarro retornou uma quilometragem inválida.");
  }
  return km;
}

export function parseAutoCarroInventory(html: string): AutoCarroInventory {
  const nextDataMatch = html.match(/<script\b[^>]*\bid=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i);
  if (!nextDataMatch?.[1]) {
    throw new Error("Não foi possível localizar os dados dos anúncios no AutoCarro.");
  }

  let json: unknown;
  try {
    json = JSON.parse(nextDataMatch[1]);
  } catch {
    throw new Error("Os dados dos anúncios do AutoCarro estão em um formato inválido.");
  }

  const parsed = inventorySchema.safeParse(json);
  if (!parsed.success) {
    throw new Error("O formato dos anúncios do AutoCarro mudou; o estoque não foi alterado.");
  }
  if (parsed.data.props.pageProps.offers.length === 0) {
    throw new Error("O AutoCarro retornou uma listagem vazia; o estoque não foi alterado por segurança.");
  }

  const vehicles = new Map<string, AutoCarroVehicle>();
  for (const offer of parsed.data.props.pageProps.offers) {
    const externalId = String(offer.offerId);
    if (vehicles.has(externalId)) {
      throw new Error(`O anúncio ${externalId} apareceu mais de uma vez na listagem do AutoCarro.`);
    }

    const optionals = [...offer.options, ...offer.addons]
      .map((item) => item.label.trim().slice(0, 120))
      .filter(Boolean);
    const plateEnd = offer.plate.trim().slice(-1) || null;

    vehicles.set(externalId, {
      externalId,
      brand: displayBrand(offer.brand),
      model: displayModel(offer.model),
      version: offer.version.trim(),
      yearFab: offer.yearManufacture,
      yearModel: offer.yearModel,
      price: offer.price,
      km: parseKm(offer.km),
      fuel: displayWords(offer.fuel),
      transmission: offer.gear.trim(),
      color: displayWords(offer.color),
      imageUrl: validImageUrl(offer.photoCover),
      description: offer.description.trim().slice(0, 20_000),
      plateEnd,
      optionals: Array.from(new Set(optionals)).slice(0, 120),
      sourceUrl: validOfferUrl(offer.link),
    });
  }

  return {
    vehicles: Array.from(vehicles.values()),
    sourceLastUpdate: parsed.data.props.pageProps.reseler?.lastUpdate ?? null,
  };
}

export function findExistingVehicle(
  incoming: AutoCarroVehicle,
  existing: VehicleSyncIdentity[],
): VehicleSyncIdentity | undefined {
  const byExternalId = existing.find(
    (vehicle) => vehicle.source === AUTOCARRO_SOURCE && vehicle.external_id === incoming.externalId,
  );
  if (byExternalId) return byExternalId;

  const byImage = existing.find(
    (vehicle) => incoming.imageUrl && vehicle.image_url && vehicle.image_url === incoming.imageUrl,
  );
  if (byImage) return byImage;

  return existing.find(
    (vehicle) =>
      vehicle.source === "manual" &&
      normalizeIdentity(vehicle.brand) === normalizeIdentity(incoming.brand) &&
      normalizeIdentity(vehicle.model) === normalizeIdentity(incoming.model) &&
      vehicle.year_model === incoming.yearModel,
  );
}

export function findVehiclesMissingFromSource(
  existing: VehicleSyncIdentity[],
  seenExternalIds: ReadonlySet<string>,
): string[] {
  return existing
    .filter(
      (vehicle) =>
        vehicle.source === AUTOCARRO_SOURCE &&
        vehicle.external_id !== null &&
        !seenExternalIds.has(vehicle.external_id) &&
        vehicle.status !== "sold",
    )
    .map((vehicle) => vehicle.id);
}
