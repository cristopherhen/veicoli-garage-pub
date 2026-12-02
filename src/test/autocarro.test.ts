import { describe, expect, it } from "vitest";
import {
  findExistingVehicle,
  findVehiclesMissingFromSource,
  parseAutoCarroInventory,
  type AutoCarroVehicle,
  type VehicleSyncIdentity,
} from "@/lib/autocarro";

const offer = {
  offerId: 2008065,
  brand: "CITROEN",
  model: "C3",
  version: "1.6 TENDANCE 16V",
  km: "76.000",
  fuel: "FLEX",
  gear: "Automático",
  color: "BRANCA",
  yearManufacture: 2016,
  yearModel: 2017,
  price: 51990,
  link: "https://m.autocarro.com.br/espacoveicoli/anuncio/citroen-c3-668-2017-branca/2008065",
  photoCover: "https://imgserver.autocarro.com.br/fotos/grande/citroen-c3.jpg",
  description: "Veículo revisado.",
  plate: "QXXXX84",
  options: [{ label: "Freios ABS" }],
  addons: [{ label: "Aceita Troca" }],
};

function htmlWith(offers: unknown[]): string {
  return `<html><script id="__NEXT_DATA__" type="application/json">${JSON.stringify({
    props: { pageProps: { reseler: { lastUpdate: "30/11/2026" }, offers } },
  })}</script></html>`;
}

function incoming(overrides: Partial<AutoCarroVehicle> = {}): AutoCarroVehicle {
  return {
    ...parseAutoCarroInventory(htmlWith([offer])).vehicles[0]!,
    ...overrides,
  };
}

function existing(overrides: Partial<VehicleSyncIdentity> = {}): VehicleSyncIdentity {
  return {
    id: "vehicle-1",
    source: "manual",
    external_id: null,
    image_url: "",
    brand: "Citroen",
    model: "C3",
    year_model: 2017,
    status: "available",
    ...overrides,
  };
}

describe("AutoCarro inventory parsing", () => {
  it("imports the advertised values without losing detail data", () => {
    const inventory = parseAutoCarroInventory(htmlWith([offer]));
    const vehicle = inventory.vehicles[0]!;

    expect(inventory.sourceLastUpdate).toBe("30/11/2026");
    expect(vehicle.externalId).toBe("2008065");
    expect(vehicle.price).toBe(51990);
    expect(vehicle.km).toBe(76000);
    expect(vehicle.yearFab).toBe(2016);
    expect(vehicle.yearModel).toBe(2017);
    expect(vehicle.plateEnd).toBe("4");
    expect(vehicle.optionals).toEqual(["Freios ABS", "Aceita Troca"]);
  });

  it("refuses an empty listing instead of marking the whole stock as sold", () => {
    expect(() => parseAutoCarroInventory(htmlWith([]))).toThrow("listagem vazia");
  });
});

describe("AutoCarro stock reconciliation", () => {
  it("reuses an existing vehicle with the same external advertisement id", () => {
    const match = existing({ source: "autocarro", external_id: "2008065", brand: "Outra", model: "Outro" });
    expect(findExistingVehicle(incoming(), [match])?.id).toBe("vehicle-1");
  });

  it("links a legacy manual vehicle by its existing AutoCarro photo", () => {
    const match = existing({ image_url: offer.photoCover });
    expect(findExistingVehicle(incoming(), [match])?.id).toBe("vehicle-1");
  });

  it("marks only missing synchronized vehicles as sold and preserves manual entries", () => {
    const rows = [
      existing({ id: "missing", source: "autocarro", external_id: "old-id" }),
      existing({ id: "already-sold", source: "autocarro", external_id: "sold-id", status: "sold" }),
      existing({ id: "manual", source: "manual", external_id: null }),
      existing({ id: "seen", source: "autocarro", external_id: "2008065" }),
    ];

    expect(findVehiclesMissingFromSource(rows, new Set(["2008065"]))).toEqual(["missing"]);
  });
});
