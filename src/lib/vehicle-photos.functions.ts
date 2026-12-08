import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { parseVehicleAdPhotos } from "./vehicle-photos";

const inputSchema = z.object({
  sourceUrl: z
    .string()
    .url()
    .refine((value) => {
      try {
        const url = new URL(value);
        return (
          url.protocol === "https:" &&
          url.hostname === "m.autocarro.com.br" &&
          url.pathname.startsWith("/espacoveicoli/anuncio/")
        );
      } catch {
        return false;
      }
    }, "Endereço de anúncio do AutoCarro inválido."),
});

/**
 * Busca as fotos da galeria de um anúncio do AutoCarro no servidor e devolve
 * as URLs em ordem. É só leitura de dados públicos; por isso não exige login.
 * Se o anúncio sair do ar ou o formato mudar, lança erro e o site mostra
 * só a foto de capa que já tem cadastrada.
 */
export const getVehiclePhotos = createServerFn({ method: "POST" })
  .inputValidator((input: { sourceUrl: string }) => inputSchema.parse(input))
  .handler(async ({ data }) => {
    const response = await fetch(data.sourceUrl, {
      cache: "no-store",
      redirect: "follow",
      signal: AbortSignal.timeout(15_000),
      headers: {
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "pt-BR,pt;q=0.9",
        "User-Agent": "EspacoVeicoliInventorySync/1.0 (+https://veicoli-garage-pub.lovable.app)",
      },
    });

    if (!response.ok) {
      throw new Error("Não foi possível carregar as fotos deste veículo.");
    }

    const html = await response.text();
    if (html.length > 3_000_000) {
      throw new Error("A resposta do AutoCarro excedeu o tamanho esperado.");
    }

    return { photos: parseVehicleAdPhotos(html) };
  });
