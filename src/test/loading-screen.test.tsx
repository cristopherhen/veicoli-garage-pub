import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LoadingScreen } from "@/components/LoadingScreen";

const SEEN_KEY = "veicoli-splash-seen";
const SPLASH_NAME = "Carregando Espaço Veicoli";

async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

describe("LoadingScreen", () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    cleanup();
  });

  it("mostra o logo enquanto o site carrega", () => {
    render(<LoadingScreen />);

    expect(screen.getByRole("status", { name: SPLASH_NAME })).toBeInTheDocument();
    expect(screen.getByAltText("Espaço Veicoli")).toBeInTheDocument();
  });

  it("esconde depois do tempo mínimo e registra a visita", async () => {
    render(<LoadingScreen />);

    await advance(0);
    await advance(1200);

    expect(screen.getByRole("status", { name: SPLASH_NAME })).toBeInTheDocument();

    await advance(500);

    expect(screen.queryByRole("status", { name: SPLASH_NAME })).not.toBeInTheDocument();
    expect(sessionStorage.getItem(SEEN_KEY)).toBe("1");
  });

  it("não aparece de novo quando a visita já foi registrada", () => {
    sessionStorage.setItem(SEEN_KEY, "1");

    render(<LoadingScreen />);

    expect(screen.queryByRole("status", { name: SPLASH_NAME })).not.toBeInTheDocument();
  });
});
