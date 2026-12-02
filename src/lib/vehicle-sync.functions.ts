import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const syncVehiclesNow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isStaff, error } = await context.supabase.rpc("is_staff", {
      _user_id: context.userId,
    });
    if (error || !isStaff) {
      throw new Error("Acesso restrito à equipe do Espaço Veicoli.");
    }

    const { runVehicleSync } = await import("./vehicle-sync.server");
    return runVehicleSync("manual", context.userId);
  });
