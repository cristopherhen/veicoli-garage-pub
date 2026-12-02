import { describe, expect, it } from "vitest";
import { assertStaffCanSyncInventory } from "@/lib/vehicle-sync-access";

describe("vehicle inventory sync access", () => {
  it("allows staff to synchronize the inventory", () => {
    expect(() => assertStaffCanSyncInventory(true)).not.toThrow();
  });

  it("blocks users without a staff role", () => {
    expect(() => assertStaffCanSyncInventory(false)).toThrow("Acesso restrito à equipe");
  });

  it("blocks requests when the staff role is absent", () => {
    expect(() => assertStaffCanSyncInventory(null)).toThrow("Acesso restrito à equipe");
  });
});
