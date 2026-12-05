// WhatsApp da loja: (51) 3015-9468 → wa.me/555130159468
export const WHATSAPP_NUMBER = "555130159468";
export const WHATSAPP_DISPLAY = "(51) 3015-9468";

export const GENERIC_WHATSAPP_MESSAGE =
  "Olá! Vim pelo site do Espaço Veicoli e gostaria de falar com a equipe.";

export function whatsappLink(message: string = GENERIC_WHATSAPP_MESSAGE): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function vehicleWhatsAppMessage(vehicle: {
  brand: string;
  model: string;
  year_model: number | string;
  price: number;
  formattedPrice: string;
}): string {
  return [
    `Olá! Tenho interesse no ${vehicle.brand} ${vehicle.model} ${vehicle.year_model}`,
    ` (${vehicle.formattedPrice}).`,
    " Pode me passar mais informações sobre disponibilidade, avaliação na troca e formas de pagamento?",
  ].join("");
}
