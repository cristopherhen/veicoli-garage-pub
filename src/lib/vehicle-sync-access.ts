export function assertStaffCanSyncInventory(isStaff: boolean | null | undefined): void {
  if (!isStaff) {
    throw new Error("Acesso restrito à equipe do Espaço Veicoli.");
  }
}
