import { describe, expect, it } from "vitest";
import { parseVehicleAdPhotos } from "@/lib/vehicle-photos";

function htmlWith(offer: unknown): string {
  return `<html><body><script id="__NEXT_DATA__" type="application/json">${JSON.stringify({
    props: { pageProps: { offer } },
  })}</script></body></html>`;
}

describe("parseVehicleAdPhotos", () => {
  it("monta as URLs completas das fotos na ordem do anúncio", () => {
    const html = htmlWith({
      photoCover:
        "https://imgserver.autocarro.com.br/fotos/grande/1846475_volvo-xc40-2-0-t4-inscription-fwd-2020-branca_3fadf7.jpg",
      photos: [
        {
          id: "10643622",
          src: "1846475_volvo-xc40-2-0-t4-inscription-fwd-2020-branca_bcc7fa.jpg",
          ord: 2,
        },
        {
          id: "10643621",
          src: "1846475_volvo-xc40-2-0-t4-inscription-fwd-2020-branca_3fadf7.jpg",
          ord: 1,
        },
        {
          id: "10643623",
          src: "1846475_volvo-xc40-2-0-t4-inscription-fwd-2020-branca_3248c1.jpg",
          ord: 3,
        },
      ],
    });

    expect(parseVehicleAdPhotos(html)).toEqual([
      "https://imgserver.autocarro.com.br/fotos/grande/1846475_volvo-xc40-2-0-t4-inscription-fwd-2020-branca_3fadf7.jpg",
      "https://imgserver.autocarro.com.br/fotos/grande/1846475_volvo-xc40-2-0-t4-inscription-fwd-2020-branca_bcc7fa.jpg",
      "https://imgserver.autocarro.com.br/fotos/grande/1846475_volvo-xc40-2-0-t4-inscription-fwd-2020-branca_3248c1.jpg",
    ]);
  });

  it("ignora arquivos inválidos e fotos repetidas", () => {
    const html = htmlWith({
      photos: [
        { id: "1", src: "1846475_foto_a.jpg", ord: 1 },
        { id: "2", src: "1846475_foto_a.jpg", ord: 2 },
        { id: "3", src: "../fora.jpg", ord: 3 },
        { id: "4", src: "https://outro-site.com.br/foto.jpg", ord: 4 },
      ],
    });

    expect(parseVehicleAdPhotos(html)).toEqual([
      "https://imgserver.autocarro.com.br/fotos/grande/1846475_foto_a.jpg",
    ]);
  });

  it("rejeita página sem os dados do anúncio", () => {
    expect(() => parseVehicleAdPhotos("<html><body>sem dados</body></html>")).toThrow();
  });
});
