import { describe, expect, it } from "vitest";
import { fiveStarReviews } from "@/lib/google-reviews";

describe("seleção de avaliações do Google", () => {
  it("inclui apenas comentários com exatamente 5 estrelas", () => {
    const review = { author: "Cliente", authorUrl: "https://www.google.com/maps", excerpt: "Avaliação", publishedAt: "2026-12-05" };
    const selected = fiveStarReviews([4, 5, 3, 5, 1].map((rating, index) => ({ ...review, author: `Cliente ${index}`, rating })));
    expect(selected.map((item) => item.author)).toEqual(["Cliente 1", "Cliente 3"]);
    expect(selected.map((item) => item.rating)).toEqual([5, 5]);
  });
});