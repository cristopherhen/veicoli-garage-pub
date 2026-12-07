import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X, ShieldCheck, LogOut, MapPin, Phone } from "lucide-react";
import { useState } from "react";
import logoUrl from "@/assets/logo-espaco-veicoli.png";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

const NAV_LINKS = [
  { to: "/" as const, label: "Início" },
  { to: "/estoque" as const, label: "Estoque" },
  { to: "/pub" as const, label: "Pub & Cardápio" },
  { to: "/admin" as const, label: "ERP Admin" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-3">
          <img
            src={logoUrl}
            alt="Espaço Veicoli"
            width={132}
            height={43}
            className="h-9 w-auto object-contain"
          />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Button asChild size="sm" variant="secondary">
                <Link to="/admin">
                  <ShieldCheck className="mr-1.5 h-4 w-4 text-primary" />
                  Painel
                </Link>
              </Button>
              <Button size="sm" variant="ghost" onClick={() => void signOut()} aria-label="Sair">
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Button asChild size="sm" variant="outline">
              <Link to="/login">Entrar no ERP</Link>
            </Button>
          )}
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-md p-2 text-foreground md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Abrir menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-background px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={`rounded-md px-3 py-2 text-sm font-medium ${
                  pathname === item.to
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 border-t border-border pt-2">
              {user ? (
                <Button
                  size="sm"
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => {
                    setOpen(false);
                    void signOut();
                  }}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sair
                </Button>
              ) : (
                <Button asChild size="sm" variant="outline" className="w-full">
                  <Link to="/login" onClick={() => setOpen(false)}>
                    Entrar no ERP
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card/60">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div className="space-y-3">
          <img
            src={logoUrl}
            alt="Espaço Veicoli"
            width={140}
            height={46}
            loading="lazy"
            className="h-9 w-auto object-contain"
          />
          <p className="text-sm text-muted-foreground">
            Pra você que busca mais. Concessionária selecionada em Porto Alegre, agora com Pub autoral integrado ao showroom.
          </p>
        </div>

        <div className="space-y-2 text-sm">
          <h3 className="font-display text-base font-bold uppercase tracking-wider text-foreground">
            Endereço & Horários
          </h3>
          <p className="flex items-start gap-2 text-muted-foreground">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            Rua Paulo Setúbal, 36 — Passo d&apos;Areia, Porto Alegre/RS
          </p>
          <p className="text-muted-foreground">
            Showroom: Seg–Sex 08h30 às 18h30 · Sáb 09h às 13h
          </p>
          <p className="text-pub-amber">
            Pub Inauguração: Qui–Sáb 17h às 23h30
          </p>
        </div>

        <div className="space-y-2 text-sm">
          <h3 className="font-display text-base font-bold uppercase tracking-wider text-foreground">
            Contato
          </h3>
          <p className="flex items-center gap-2 text-muted-foreground">
            <Phone className="h-4 w-4 text-primary" />
            (51) 3015-9468 · WhatsApp
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/estoque" className="text-foreground underline-offset-4 hover:text-primary hover:underline">
              Ver Estoque
            </Link>
            <Link to="/pub" className="text-pub-amber underline-offset-4 hover:underline">
              Cardápio do Pub
            </Link>
            <Link to="/admin" className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
              Área ERP
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-7xl px-4 py-4 text-center text-sm text-muted-foreground sm:px-6">
          Site criado por Cristopher Henrique
        </p>
      </div>
    </footer>
  );
}