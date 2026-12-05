import { describe, expect, it } from "vitest";
import {
  whatsappLink,
  vehicleWhatsAppMessage,
  WHATSAPP_NUMBER,
  WHATSAPP_DISPLAY,
} from "@/lib/whatsapp";

describe("WhatsApp da loja", () => {
  it("usa o número informado pela loja, no formato internacional", () => {
    expect(WHATSAPP_NUMBER).toBe("555130159468");
    expect(WHATSAPP_DISPLAY).toBe("(51) 3015-9468");
  });

  it("gera link wa.me com a mensagem codificada", () => {
    expect(whatsappLink("Olá! Tudo bem?")).toBe(
      "https://wa.me/555130159468?text=Ol%C3%A1!%20Tudo%20bem%3F",
    );
  });

  it("monta a mensagem do veículo com marca, modelo, ano e preço", () => {
    const message = vehicleWhatsAppMessage({
      brand: "Volkswagen",
      model: "Golf",
      year_model: 2019,
      price: 89900,
      formattedPrice: "R$ 89.900,00",
    });

    expect(message).toContain("Volkswagen Golf 2019");
    expect(message).toContain("R$ 89.900,00");
    expect(message).toContain("avaliação na troca");
  });
});
