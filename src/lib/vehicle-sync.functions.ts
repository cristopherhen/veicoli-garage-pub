import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertStaffCanSyncInventory } from "./vehicle-sync-access";

export const syncVehiclesNow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isStaff, error } = await context.supabase.rpc("is_staff", {
      _user_id: context.userId,
    });
    if (error) {
      throw new Error("Não foi possível validar a permissão para sincronizar o estoque.");
    }
    assertStaffCanSyncInventory(isStaff);

    const { runVehicleSync } = await import("./vehicle-sync.server");
    return runVehicleSync("manual", context.userId);
  });
