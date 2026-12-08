import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { administratorEmailSchema, assertAdministratorAccess } from "./administrator-access";

export const listAdministrators = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError) throw new Error("Não foi possível verificar sua permissão.");
    assertAdministratorAccess(isAdmin);
    const { data, error } = await context.supabase.rpc("list_erp_administrators");
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const addAdministrator = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { email: string }) => administratorEmailSchema.parse(input))
  .handler(async ({ context, data }) => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError) throw new Error("Não foi possível verificar sua permissão.");
    assertAdministratorAccess(isAdmin);
    const { data: created, error } = await context.supabase.rpc("add_erp_administrator", {
      _email: data.email,
    });
    if (error) throw new Error(error.message);
    return { created: created === true };
  });