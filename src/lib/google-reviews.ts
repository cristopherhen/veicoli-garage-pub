export interface GoogleReview {
  author: string;
  authorUrl: string;
  rating: number;
  excerpt: string;
  publishedAt: string;
}

// Public Google Maps snapshot retrieved on 2026-12-05; not a live feed.
export const googleBusinessReviews = {
  placeId: "ChIJFZP1WDV3GZURWvLHkSo-Dpg",
  rating: 4.9,
  reviewCount: 48,
  checkedAt: "05/12/2026",
  mapsUrl: "https://maps.google.com/?cid=10956763295994344026",
  reviews: [
    {
      author: "Luciano",
      authorUrl: "https://www.google.com/maps/contrib/104770868958951168320/reviews",
      rating: 5,
      excerpt: "Atendimento transparente, suporte completo e muita atenção aos detalhes. Recomendo fortemente a quem procura comprar um carro com segurança e confiança.",
      publishedAt: "2026-06-12",
    },
    {
      author: "Leandro Pires",
      authorUrl: "https://www.google.com/maps/contrib/101900505604742225274/reviews",
      rating: 5,
      excerpt: "Minha experiência com a ESPAÇO VEICOLI sempre foi excepcional. Trata-se de uma empresa que se destaca pelo atendimento verdadeiramente personalizado, atencioso, transparente e, acima de tudo, pela absoluta confiança que transmite aos seus clientes.",
      publishedAt: "2026-10-01",
    },
    {
      author: "Isadora M",
      authorUrl: "https://www.google.com/maps/contrib/105859371695637916831/reviews",
      rating: 5,
      excerpt: "Do início ao fim do negócio, o Fábio foi extremamente gentil e atencioso, sanando todas as minhas dúvidas e sempre transparente, auxiliando em tudo que precisava e inclusive no envio do veículo para outro estado.",
      publishedAt: "2026-06-30",
    },
  ] satisfies GoogleReview[],
};

export function fiveStarReviews(reviews: readonly GoogleReview[]) {
  return reviews.filter((review) => review.rating === 5);
}

export function pickRandomReviews<T>(reviews: readonly T[], count: number): T[] {
  const shuffled = [...reviews];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, Math.max(0, Math.min(count, shuffled.length)));
}