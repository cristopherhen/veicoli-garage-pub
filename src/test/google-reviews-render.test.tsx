import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { GoogleReviews } from "@/components/GoogleReviews";

function excerpts() {
  return screen.getAllByRole("blockquote").map((el) => el.textContent);
}

describe("GoogleReviews", () => {
  afterEach(() => cleanup());

  it("mostra as mesmas avaliações em duas renderizações seguidas", () => {
    const first = render(<GoogleReviews />);
    const shownFirst = excerpts();
    first.unmount();

    render(<GoogleReviews />);

    expect(shownFirst).toHaveLength(3);
    expect(excerpts()).toEqual(shownFirst);
  });
});
