import { describe, expect, it } from "vitest";
import { administratorEmailSchema, assertAdministratorAccess } from "@/lib/administrator-access";

describe("Administrator access", () => {
  it("allows an administrator to manage administrators", () => {
    expect(() => assertAdministratorAccess(true)).not.toThrow();
  });
  it("rejects staff and ordinary users without the admin role", () => {
    expect(() => assertAdministratorAccess(false)).toThrow("Somente administradores");
  });
  it("rejects an absent admin role", () => {
    expect(() => assertAdministratorAccess(null)).toThrow("Somente administradores");
  });
  it("normalizes email before promotion", () => {
    expect(administratorEmailSchema.parse({ email: "  Pessoa@Empresa.com.br  " })).toEqual({ email: "pessoa@empresa.com.br" });
  });
  it("rejects invalid email", () => {
    expect(administratorEmailSchema.safeParse({ email: "pessoa" }).success).toBe(false);
  });
});