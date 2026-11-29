export function formatBRL(value: number | string): string {
  const num = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(num)) return "R$ 0,00";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(num);
}

export function formatKm(km: number): string {
  return `${new Intl.NumberFormat("pt-BR").format(km)} km`;
}

export const PUB_CATEGORY_LABELS: Record<string, string> = {
  drink_autoral: "Drinks Autorais",
  chopp_cerveja: "Chopps & Cervejas",
  sem_alcool: "Sem Álcool (Zero Km)",
  burguer_prato: "Burguers & Pratos",
  petisco: "Petiscos da Garagem",
};

export const ORDER_STATUS_LABELS: Record<string, string> = {
  open: "Aberto",
  preparing: "Preparando",
  ready: "Pronto",
  delivered: "Entregue",
  paid: "Pago",
  cancelled: "Cancelado",
};

export const VEHICLE_STATUS_LABELS: Record<string, string> = {
  available: "Disponível",
  reserved: "Reservado",
  sold: "Vendido",
};