import { useEffect, useState } from "react";
import logoUrl from "@/assets/logo-espaco-veicoli.png";

const SEEN_KEY = "veicoli-splash-seen";
const MIN_VISIBLE_MS = 1200;
const MAX_WAIT_MS = 3500;
const FADE_MS = 450;

function waitForFonts(): Promise<void> {
  if (typeof document === "undefined") return Promise.resolve();
  const fonts = (document as Document & { fonts?: { ready?: Promise<unknown> } }).fonts;
  if (!fonts?.ready) return Promise.resolve();
  return fonts.ready.then(() => undefined).catch(() => undefined);
}

function waitForWindowLoad(): Promise<void> {
  if (typeof window === "undefined" || document.readyState === "complete") {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    window.addEventListener("load", () => resolve(), { once: true });
  });
}

function hasSeenSplash(): boolean {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

function markSplashSeen(): void {
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Navegação privada: a tela apenas volta a aparecer na próxima abertura.
  }
}

export function LoadingScreen() {
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (hasSeenSplash()) {
      setVisible(false);
      return;
    }

    let cancelled = false;
    let maxTimer: number | undefined;
    let fadeTimer: number | undefined;
    let hideTimer: number | undefined;
    const startedAt = Date.now();

    const finish = () => {
      if (cancelled) return;
      const remaining = Math.max(0, MIN_VISIBLE_MS - (Date.now() - startedAt));
      fadeTimer = window.setTimeout(() => {
        if (cancelled) return;
        setLeaving(true);
        hideTimer = window.setTimeout(() => {
          if (cancelled) return;
          markSplashSeen();
          setVisible(false);
        }, FADE_MS);
      }, remaining);
    };

    const capped = new Promise<void>((resolve) => {
      maxTimer = window.setTimeout(resolve, MAX_WAIT_MS);
    });

    Promise.race([Promise.all([waitForFonts(), waitForWindowLoad()]), capped])
      .then(() => {
        if (maxTimer !== undefined) window.clearTimeout(maxTimer);
        finish();
      })
      .catch(() => finish());

    return () => {
      cancelled = true;
      if (maxTimer !== undefined) window.clearTimeout(maxTimer);
      if (fadeTimer !== undefined) window.clearTimeout(fadeTimer);
      if (hideTimer !== undefined) window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Carregando Espaço Veicoli"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center gap-7 bg-background px-6 transition-opacity duration-500 ease-out ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <img
        src={logoUrl}
        alt="Espaço Veicoli"
        width={220}
        height={72}
        className="vehicles-splash-logo h-16 w-auto object-contain sm:h-20"
      />
      <p className="vehicles-splash-tagline font-display text-xs font-semibold uppercase tracking-[0.32em] text-muted-foreground sm:text-sm">
        Concessionária &amp; Pub · Porto Alegre
      </p>
      <span
        className="h-1 w-44 overflow-hidden rounded-full bg-secondary"
        aria-hidden="true"
      >
        <span className="vehicles-splash-bar block h-full w-1/3 rounded-full bg-primary" />
      </span>
    </div>
  );
}
