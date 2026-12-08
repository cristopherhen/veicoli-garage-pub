import { z } from "zod";

export const AUTOCARRO_PHOTO_BASE = "https://imgserver.autocarro.com.br/fotos/grande/";

const photoSchema = z
  .object({
    src: z.string().min(1).max(300),
    ord: z.coerce.number().int().min(0).max(1000).default(0),
  })
  .passthrough();

const adPageSchema = z.object({
  props: z.object({
    pageProps: z.object({
      offer: z.object({
        photos: z.array(photoSchema).max(100).default([]),
      }),
    }),
  }),
});

function validPhotoFilename(value: string): boolean {
  return /^[A-Za-z0-9][A-Za-z0-9._-]*\.(jpg|jpeg|png|webp)$/i.test(value) && !value.includes("..");
}

/**
 * Extrai as URLs das fotos da galeria da página de um anúncio do AutoCarro
 * a partir do JSON embutido (`__NEXT_DATA__`). A listagem da loja só traz a
 * foto de capa; as demais fotos só existem na página de cada anúncio, em
 * `props.pageProps.offer.photos`, onde `src` é só o nome do arquivo.
 */
export function parseVehicleAdPhotos(html: string): string[] {
  const nextDataMatch = html.match(
    /<script\b[^>]*\bid=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i,
  );
  if (!nextDataMatch?.[1]) {
    throw new Error("Não foi possível localizar as fotos do anúncio no AutoCarro.");
  }

  let json: unknown;
  try {
    json = JSON.parse(nextDataMatch[1]);
  } catch {
    throw new Error("Os dados do anúncio do AutoCarro estão em um formato inválido.");
  }

  const parsed = adPageSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error(
      "O formato da página do anúncio do AutoCarro mudou; as fotos não puderam ser carregadas.",
    );
  }

  const photos = parsed.data.props.pageProps.offer.photos
    .filter((photo) => validPhotoFilename(photo.src))
    .sort((a, b) => a.ord - b.ord)
    .map((photo) => `${AUTOCARRO_PHOTO_BASE}${photo.src}`);

  return Array.from(new Set(photos)).slice(0, 30);
}
