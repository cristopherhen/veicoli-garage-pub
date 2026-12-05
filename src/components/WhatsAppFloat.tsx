import { useRouterState } from "@tanstack/react-router";
import { whatsappLink, WHATSAPP_DISPLAY } from "@/lib/whatsapp";
import { WhatsAppGlyph } from "@/components/WhatsAppGlyph";

const HIDDEN_PREFIXES = ["/admin", "/login", "/reset-password"];

function isHiddenPath(pathname: string) {
  return HIDDEN_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export function WhatsAppFloat() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (isHiddenPath(pathname)) return null;

  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Falar no WhatsApp com a loja ${WHATSAPP_DISPLAY}`}
      className="group fixed bottom-5 right-4 z-50 flex items-center gap-2 rounded-full bg-whatsapp px-4 py-3.5 font-semibold text-whatsapp-foreground shadow-lg shadow-black/40 ring-1 ring-whatsapp-foreground/15 transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-whatsapp-foreground/60 sm:bottom-6 sm:right-6"
    >
      <WhatsAppGlyph className="h-6 w-6 shrink-0" />
      <span className="hidden text-sm leading-none sm:inline">WhatsApp</span>
      <span className="sr-only">WhatsApp {WHATSAPP_DISPLAY}</span>
    </a>
  );
}
