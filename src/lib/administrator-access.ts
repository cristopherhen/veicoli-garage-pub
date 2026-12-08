import { z } from "zod";

export function assertAdministratorAccess(isAdmin: boolean | null) {
  if (isAdmin !== true) {
    throw new Error("Somente administradores podem gerenciar administradores.");
  }
}

export const administratorEmailSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).email("Informe um e-mail válido."),
});