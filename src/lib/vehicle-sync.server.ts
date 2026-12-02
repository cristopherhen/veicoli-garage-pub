import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";
import {
  AUTOCARRO_SOURCE,
  AUTOCARRO_STOCK_URL,
  findExistingVehicle,
  findVehiclesMissingFromSource,
  parseAutoCarroInventory,
} from "./autocarro";

export type VehicleSyncTrigger = "manual" | "schedule";

export interface VehicleSyncResult {
  runId: string | null;
  status: "success" | "already_running";
  found: number;
  created: number;
  updated: number;
  sold: number;
  sourceLastUpdate: string | null;
  finishedAt: string;
}

async function fetchInventoryHtml(): Promise<string> {
  const response = await fetch(AUTOCARRO_STOCK_URL, {
    cache: "no-store",
    redirect: "follow",
    signal: AbortSignal.timeout(25_000),
    headers: {
      Accept: "text/html,application/xhtml+xml",
      "Accept-Language": "pt-BR,pt;q=0.9",
      "User-Agent": "EspacoVeicoliInventorySync/1.0 (+https://veicoli-garage-pub.lovable.app)",
    },
  });

  if (!response.ok) {
    throw new Error(`O AutoCarro respondeu com status ${response.status}; o estoque não foi alterado.`);
  }

  const html = await response.text();
  if (html.length > 3_000_000) {
    throw new Error("A resposta do AutoCarro excedeu o tamanho esperado; o estoque não foi alterado.");
  }
  return html;
}

export async function runVehicleSync(
  triggerType: VehicleSyncTrigger,
  createdBy?: string,
): Promise<VehicleSyncResult> {
  const staleBefore = new Date(Date.now() - 15 * 60 * 1000).toISOString();
  const { error: staleError } = await supabaseAdmin
    .from("vehicle_sync_runs")
    .update({
      status: "error",
      finished_at: new Date().toISOString(),
      error_message: "Sincronização encerrada por tempo limite.",
    })
    .eq("source", AUTOCARRO_SOURCE)
    .eq("status", "running")
    .lt("started_at", staleBefore);
  if (staleError) throw staleError;

  const { data: run, error: runError } = await supabaseAdmin
    .from("vehicle_sync_runs")
    .insert({ source: AUTOCARRO_SOURCE, trigger_type: triggerType, created_by: createdBy ?? null })
    .select("id")
    .single();

  if (runError?.code === "23505") {
    return {
      runId: null,
      status: "already_running",
      found: 0,
      created: 0,
      updated: 0,
      sold: 0,
      sourceLastUpdate: null,
      finishedAt: new Date().toISOString(),
    };
  }
  if (runError) throw runError;

  try {
    const html = await fetchInventoryHtml();
    const inventory = parseAutoCarroInventory(html);
    const syncedAt = new Date().toISOString();

    const { data: existing, error: existingError } = await supabaseAdmin
      .from("vehicles")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1000);
    if (existingError) throw existingError;

    const currentVehicles: Tables<"vehicles">[] = existing ?? [];
    const seenExternalIds = new Set<string>();
    let created = 0;
    let updated = 0;

    for (const vehicle of inventory.vehicles) {
      seenExternalIds.add(vehicle.externalId);
      const values = {
        brand: vehicle.brand,
        model: vehicle.model,
        version: vehicle.version,
        year_fab: vehicle.yearFab,
        year_model: vehicle.yearModel,
        price: vehicle.price,
        km: vehicle.km,
        fuel: vehicle.fuel || "Não informado",
        transmission: vehicle.transmission || "Não informado",
        color: vehicle.color || "Não informada",
        plate_end: vehicle.plateEnd,
        status: "available",
        description: vehicle.description,
        image_url: vehicle.imageUrl,
        optionals: vehicle.optionals,
        source: AUTOCARRO_SOURCE,
        external_id: vehicle.externalId,
        source_url: vehicle.sourceUrl,
        source_synced_at: syncedAt,
        updated_at: syncedAt,
      };

      const match = findExistingVehicle(vehicle, currentVehicles);
      if (match) {
        const payload: TablesUpdate<"vehicles"> = values;
        const { error } = await supabaseAdmin.from("vehicles").update(payload).eq("id", match.id);
        if (error) throw error;
        updated += 1;
      } else {
        const payload: TablesInsert<"vehicles"> = values;
        const { error } = await supabaseAdmin.from("vehicles").insert(payload);
        if (error) throw error;
        created += 1;
      }
    }

    const missingIds = findVehiclesMissingFromSource(currentVehicles, seenExternalIds);
    if (missingIds.length > 0) {
      const { error } = await supabaseAdmin
        .from("vehicles")
        .update({ status: "sold", source_synced_at: syncedAt, updated_at: syncedAt })
        .in("id", missingIds);
      if (error) throw error;
    }

    const finishedAt = new Date().toISOString();
    const { error: finishError } = await supabaseAdmin
      .from("vehicle_sync_runs")
      .update({
        status: "success",
        finished_at: finishedAt,
        source_last_update: inventory.sourceLastUpdate,
        vehicles_found: inventory.vehicles.length,
        vehicles_created: created,
        vehicles_updated: updated,
        vehicles_sold: missingIds.length,
      })
      .eq("id", run.id);
    if (finishError) throw finishError;

    return {
      runId: run.id,
      status: "success",
      found: inventory.vehicles.length,
      created,
      updated,
      sold: missingIds.length,
      sourceLastUpdate: inventory.sourceLastUpdate,
      finishedAt,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Falha desconhecida na sincronização.";
    await supabaseAdmin
      .from("vehicle_sync_runs")
      .update({ status: "error", finished_at: new Date().toISOString(), error_message: message.slice(0, 1000) })
      .eq("id", run.id);
    throw error;
  }
}
