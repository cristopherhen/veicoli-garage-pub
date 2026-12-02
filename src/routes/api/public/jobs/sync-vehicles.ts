import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

const bodySchema = z.object({ source: z.literal("autocarro") });

export const Route = createFileRoute("/api/public/jobs/sync-vehicles")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;

        const parsedBody = bodySchema.safeParse(await request.json().catch(() => null));
        if (!parsedBody.success) {
          return Response.json({ success: false, error: "Corpo da requisição inválido." }, { status: 400 });
        }

        try {
          const { runVehicleSync } = await import("@/lib/vehicle-sync.server");
          const result = await runVehicleSync("schedule");
          return Response.json({ success: true, result });
        } catch (error) {
          console.error("Falha na sincronização agendada do estoque:", error);
          return Response.json(
            { success: false, error: "Não foi possível sincronizar o estoque com o AutoCarro." },
            { status: 500 },
          );
        }
      },
    },
  },
});
