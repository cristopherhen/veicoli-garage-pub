export interface GoogleReview {
  author: string;
  authorUrl: string;
  rating: number;
  excerpt: string;
  publishedAt: string;
}

// Public Google Maps snapshot retrieved on 2026-12-05, with 6 more reviews
// collected on 2026-12-07; not a live feed. Google showed only relative
// dates for the added reviews ("um mês atrás", "8 meses atrás",
// "2 anos atrás"), so their publishedAt dates are approximations derived
// from those relative dates, not exact publication dates.
export const googleBusinessReviews = {
  placeId: "ChIJFZP1WDV3GZURWvLHkSo-Dpg",
  rating: 4.9,
  reviewCount: 48,
  checkedAt: "07/12/2026",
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
    {
      author: "Mauricio Semedo Semedo",
      authorUrl: "https://www.google.com/maps/contrib/108502652954402430116/reviews",
      rating: 5,
      excerpt: "Quero deixar registrado meu agradecimento ao Espaço Veicolli pela venda do meu CRV. Time sério, que explica tudo com clareza, sem pressão e tratando o cliente com respeito de verdade. Saí tranquilo e satisfeito com a negociação. Recomendo! 🙌",
      publishedAt: "2026-11-07",
    },
    {
      author: "Leonardo Teixeira",
      authorUrl: "https://www.google.com/maps/contrib/106848707546288323504/reviews",
      rating: 5,
      excerpt: "Excelente atendimento e negociação transparente. Tudo de acordo com as informações passadas antes da visita à loja pra ver o carro. Recomendo.",
      publishedAt: "2026-11-07",
    },
    {
      author: "fabricio araujo",
      authorUrl: "https://www.google.com/maps/contrib/106152180298822784661/reviews",
      rating: 5,
      excerpt: "Deixei meu carro para o parceiro Fábio Nogueira e o mesmo prestou um belo trabalho de venda, serviço diferenciado, super indico o trabalho dele !!!!👏👏👏👏👏",
      publishedAt: "2026-11-07",
    },
    {
      author: "Luis Laufer",
      authorUrl: "https://www.google.com/maps/contrib/105711765275886754042/reviews",
      rating: 5,
      excerpt: "Excelente atendimento do Fábio e sua esposa proprietários da loja Espaço Veicoli na compra do meu carro. Ajudou-me em todo o processo de transferência do título e da vistoria junto ao Detran, sempre atento esclarecendo minhas dúvidas. Recomendo está loja pelo atendimento e transparência na compra e do veículo e cuidado de sua procedência.",
      publishedAt: "2026-11-07",
    },
    {
      author: "FERNANDO DA SILVA CORREA ASSI",
      authorUrl: "https://www.google.com/maps/contrib/113507756923370831373/reviews",
      rating: 5,
      excerpt: "A espaço VEICOLI tornou possível um dos dias mais felizes da minha vida, gratidão meu amigo Fábio, você vai longe o atendimento excepcional, este negocio só foi possível por que aconteceu na espaço @espacoveicoli. E tirando a amizade de lado(se isso for possível) Já te admirava pelo serviço prestado a categoria dos técnicos e tecnólogos em radiologia, agora vejo em você uma das pessoas mais capacitadas no ramo de venda de automóveis, dedicado, entregando qualidade e garantindo satisfação aos seus clientes. Gratidão Fábio e Vivi pela atenção dedicada a mim e a minha esposa. Lembrando ele não é apenas um vendedor, ele procura o automóvel que você precisa e entrega onde você estiver.",
      publishedAt: "2026-04-07",
    },
    {
      author: "Luiz MARQUES",
      authorUrl: "https://www.google.com/maps/contrib/112036437911955778680/reviews",
      rating: 5,
      excerpt: "Adquiri meu novo carro um Ford Territori 2024 0km com a consultoria da Espaço Veicoli. Fábio me deu toda consultoria, acompanhamento desde a escolha até a entrega do veículo. Super indico. Estou muito feliz com essa escolha e com todo o auxílio da Espaço Veicoli. Meu muito obrigado.",
      publishedAt: "2024-12-07",
    },
  ] satisfies GoogleReview[],
};

export function fiveStarReviews(reviews: readonly GoogleReview[]) {
  return reviews.filter((review) => review.rating === 5);
}

export function pickRandomReviews<T>(reviews: readonly T[], count: number): T[] {
  const pool = reviews.slice();
  const picked: T[] = [];
  const target = Math.max(0, Math.min(count, pool.length));

  while (picked.length < target) {
    const index = Math.floor(Math.random() * pool.length);
    const [item] = pool.splice(index, 1);
    if (item !== undefined) picked.push(item);
  }

  return picked;
}