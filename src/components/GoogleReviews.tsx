import { ExternalLink, RefreshCw, Star } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { fiveStarReviews, googleBusinessReviews, pickRandomReviews } from "@/lib/google-reviews";

function FiveStars() {
  return (
    <span className="inline-flex shrink-0 gap-1 text-pub-amber" aria-label="5 de 5 estrelas">
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />
      ))}
    </span>
  );
}

export function GoogleReviews() {
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const allFiveStarReviews = useMemo(
    () => fiveStarReviews(googleBusinessReviews.reviews),
    [],
  );
  const reviews = useMemo(
    // A primeira renderização precisa ser igual no servidor e no navegador,
    // senão o HTML hidrata com avaliações diferentes.
    () =>
      shuffleSeed === 0
        ? allFiveStarReviews.slice(0, 3)
        : pickRandomReviews(allFiveStarReviews, 3),
    [allFiveStarReviews, shuffleSeed],
  );

  return (
    <section aria-labelledby="google-reviews-heading" className="border-t border-border bg-card/50">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="mb-2 text-sm font-semibold text-muted-foreground">Espaço Veicoli no Google</p>
            <h2 id="google-reviews-heading" className="font-display text-4xl font-bold uppercase text-foreground sm:text-5xl">
              Quem comprou, recomenda
            </h2>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="font-display text-5xl font-bold text-foreground" aria-label="Nota 4,9 de 5">
                {googleBusinessReviews.rating.toLocaleString("pt-BR")}
                <span className="ml-1 text-xl text-muted-foreground">/ 5</span>
              </span>
              <div>
                <p className="text-sm font-medium text-pub-amber">Avaliações no Google</p>
                <p className="mt-1 text-sm text-muted-foreground">{googleBusinessReviews.reviewCount} avaliações</p>
              </div>
            </div>
          </div>
          <Button asChild variant="outline" className="gap-2">
            <a href={googleBusinessReviews.mapsUrl} target="_blank" rel="noopener noreferrer">
              Ver todas no Google <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {reviews.map((review) => (
            <figure key={review.authorUrl} className="flex min-w-0 flex-col rounded-lg border border-border bg-card p-5 sm:p-6">
              <FiveStars />
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-foreground">
                “{review.excerpt}”
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-border pt-4">
                <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-foreground">
                  {review.author.split(" ").map((part) => part[0]).slice(0, 2).join("")}
                </span>
                <div className="min-w-0">
                  <a href={review.authorUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-foreground underline-offset-4 hover:underline">
                    {review.author}
                    <ExternalLink className="ml-1.5 inline h-3 w-3" aria-hidden="true" />
                  </a>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    <time dateTime={review.publishedAt}>{review.publishedAt.split("-").reverse().join("/")}</time> · Google
                  </p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-8 flex flex-col items-center gap-2">
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => setShuffleSeed((seed) => seed + 1)}
          >
            <RefreshCw className="h-4 w-4" />
            Ver outras avaliações
          </Button>
          <p className="text-xs text-muted-foreground">
            Exibindo 3 de {allFiveStarReviews.length} avaliações 5 estrelas cadastradas
          </p>
        </div>
        <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
          Fonte: Google Maps · Consultado em {googleBusinessReviews.checkedAt}. Trechos de avaliações 5 estrelas; a nota considera todas as avaliações.
        </p>
      </div>
    </section>
  );
}