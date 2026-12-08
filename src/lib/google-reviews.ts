export interface GoogleReview {
  author: string;
  authorUrl: string;
  rating: number;
  excerpt: string;
  publishedAt: string;
}

// Public Google Maps snapshot retrieved on 2026-12-05, with 6 more reviews
// collected on 2026-12-07 and 10 more collected later the same day; not a
// live feed. Google showed only relative dates for the added reviews
// ("um mês atrás", "8 meses atrás", "2 anos atrás", etc.), so their
// publishedAt dates are approximations derived from those relative dates,
// not exact publication dates.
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
    {
      author: "Emanuel Baldi",
      authorUrl: "https://www.google.com/maps/contrib/109179089351437753135/reviews",
      rating: 5,
      excerpt: "Confiança.\nEssa é a palavra que define a Espaço Veicoli.\nO Fábio tem um atendimento diferenciado, sempre explicando bem todas as etapas do processo, sem meias palavras, deixando todos os prós e contras bem esclarecidos.\nFoi a primeira vez que adquirimos um carro usado e estávamos muito ansiosos e desconfiados com o processo. Aos poucos fomos confiando no Fábio e no final saímos muito satisfeitos com a aquisição!\nNossa próxima troca de carro com certeza vai ser na Espaço Veicoli!",
      publishedAt: "2026-04-07",
    },
    {
      author: "Andrea Porcher",
      authorUrl: "https://www.google.com/maps/contrib/101294568713357954759/reviews",
      rating: 5,
      excerpt: "Já é a segunda vez que conto com o excelente atendimento da espaço veicoli. O Fábio, além de consultor, é um ótimo conselheiro. Minhas duas compras foram na base da confiança. Só fui ver depois. Não me incomodei com nada. A Viviane, uma queridona. Super indico e recomendo o local. Gratidão!",
      publishedAt: "2025-12-07",
    },
    {
      author: "Junior Giaparelli",
      authorUrl: "https://www.google.com/maps/contrib/116658574859133556527/reviews",
      rating: 5,
      excerpt: "Seriedade e profissionalismo com carros de procedência! Parabéns",
      publishedAt: "2023-12-07",
    },
    {
      author: "Diego Lamana",
      authorUrl: "https://www.google.com/maps/contrib/115135923553433821630/reviews",
      rating: 5,
      excerpt: "Quero deixar aqui meu registro de agradecimento a competência e excelência em todas as etapas do atendimento da Espaço Veicoli e sua equipe.\nMeu agradecimento ao Fabio por seu profissionalismo, atenção, dedicação, gentileza, transparência na negociação e atendimento cordial. Recebi o carro higienizado e revisado na autorizada.\nÉ a minha segunda experiência com 100% de certeza que fiz a compra certa!\nSó tenho a agradecer, quem procura produtos de primeira, quer ser bem recebido e obter um ótimo negócio, indico está loja.\nRecomendo a todos a Espaço Veicoli é de extrema confiança.\n\nGratidão por tudo!!!!\nForte abraço.",
      publishedAt: "2023-12-07",
    },
    {
      author: "Nicky's B",
      authorUrl: "https://www.google.com/maps/contrib/104781739746435927650/reviews",
      rating: 5,
      excerpt: "Venho aqui agradecer pelo excelente serviço prestado pela Espaço Veicoli. O proprietário do estabelecimento, Fábio, com toda a sua expertise, honestidade e profissionalismo, foi quem me convenceu, sem exercer qualquer tipo de pressão, a fazer o negócio que era melhor para mim em primeiro lugar. Fábio me passou muita confiança do início ao fim da negociação, o que foi decisivo para a minha escolha por um veículo seminovo. Fábio cumpriu todas as combinações que foram feitas por telefone e foi muito justo na avaliação do veículo que foi oferecido na troca. O veículo adquirido era exatamente como nas fotos e vídeos que eu havia recebido no telefone. Importante destacar que os veículos que são vendidos no espaço são muito bem conservados e abrigados, o que chamou minha atenção durante a visita in loco. Por fim, gostaria mais uma vez de agradecer toda a equipe da Espaço Veicoli pela atenção e pela honestidade. Recomendo esse local de olhos fechado.",
      publishedAt: "2025-12-07",
    },
    {
      author: "Jose Otávio Mendes Simões",
      authorUrl: "https://www.google.com/maps/contrib/110153650575004961502/reviews",
      rating: 5,
      excerpt: "Minha compra superou as expectativas. O Fábio foi muito atencioso e criterioso na negociação. Empresa bem organizada e séria. Muito satisfeito com a aquisição da Super Tenere 750",
      publishedAt: "2025-12-07",
    },
    {
      author: "Guilherme Soliman",
      authorUrl: "https://www.google.com/maps/contrib/110680861543106510099/reviews",
      rating: 5,
      excerpt: "Gostaria de expressar minha satisfação e felicidade em realizar compra de um automóvel com Fabio e sua equipe. Esqueça a idéia que você possa ter sobre empresas de revenda de carros, a Espaço Veicoli é totalmente diferenciada. Atendimento premium, transparência, comunicação e processos funcionaram 100% na minha transação. Fábio revisou o carro em autorizada, entregou higienizado, vitrificado, com documentos + transferência realizada e também emplacado. Cafezinho com chocolate no atendimento, ótimo papo (não aquele de vendedor tradicional que tenta te empurrar de todo jeito), ofereceu carona de volta para casa... enfim, a experiência que tive foi realmente excelente. Fidelizou um novo cliente e sem duvidas irá ganhar recomendações de minha parte. Obrigado e abs!",
      publishedAt: "2023-12-07",
    },
    {
      author: "Marcelo Bicca",
      authorUrl: "https://www.google.com/maps/contrib/114552024739236556960/reviews",
      rating: 5,
      excerpt: "Um atendimento de primeira, com uma educação e atenção a necessidade dos clientes, procurávamos um carro com algumas características e alí achamos, fomos muito bem atendidos. É podem ter certeza, que e um lugar e indicarei.",
      publishedAt: "2025-12-07",
    },
    {
      author: "Flávia",
      authorUrl: "https://www.google.com/maps/contrib/112860005379916258465/reviews",
      rating: 5,
      excerpt: "Revenda maravilhosa e idônea, tivemos um excelente suporte e atendimento por parte do Fábio, sempre muito atencioso e com certeza se formos comprar novamente um carro será com eles!",
      publishedAt: "2024-12-07",
    },
    {
      author: "Luciano Pires",
      authorUrl: "https://www.google.com/maps/contrib/107674406453165424827/reviews",
      rating: 5,
      excerpt: "Vale conhecer e conversar com o Fábio! É para fechar negócio!",
      publishedAt: "2026-07-07",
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