import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import logoUrl from "@/assets/logo-espaco-veicoli.png";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Acesso ERP — Espaço Veicoli" },
      { name: "description", content: "Acesse o painel administrativo e ERP do Espaço Veicoli & Pub." },
      { property: "og:title", content: "Acesso ERP — Espaço Veicoli" },
      { property: "og:description", content: "Login da equipe Espaço Veicoli." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);

  useEffect(() => {
    if (user) {
      void navigate({ to: "/admin" });
    }
  }, [user, navigate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        toast.success("Link de redefinição enviado para o seu e-mail.");
        setMode("signin");
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { full_name: fullName.trim() },
          },
        });
        if (error) throw error;
        if (!data.session) {
          setCheckEmail(true);
          toast.success("Conta criada! Confirme seu e-mail para entrar.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Bem-vindo ao ERP Espaço Veicoli.");
        void navigate({ to: "/admin" });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro na autenticação.");
    } finally {
      setBusy(false);
    }
  }

  async function handleOAuth(provider: "google" | "lovable") {
    setBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (result.error) throw result.error;
      if (result.redirected) return;
      void navigate({ to: "/admin" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível entrar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <img src={logoUrl} alt="Espaço Veicoli" width={150} height={49} className="mb-4 h-10 w-auto" />
          <h1 className="font-display text-3xl font-bold uppercase">
            {mode === "signin" ? "Acesso ao ERP" : mode === "signup" ? "Criar Conta" : "Recuperar Senha"}
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Gestão de estoque, cardápio do pub, pedidos e financeiro
          </p>
        </div>

        {checkEmail ? (
          <div className="space-y-4 text-center">
            <p className="text-sm text-foreground">
              Enviamos um link de confirmação para <strong>{email}</strong>. Abra seu e-mail para ativar a conta.
            </p>
            <Button variant="outline" className="w-full" onClick={() => { setCheckEmail(false); setMode("signin"); }}>
              Voltar para o login
            </Button>
          </div>
        ) : (
          <>
            {mode !== "forgot" && (
              <div className="mb-5 space-y-2.5">
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 w-full justify-center gap-2.5 border-[#8E918F] bg-[#131314] text-[#E3E3E3] hover:bg-[#1f1f21] hover:text-[#E3E3E3]"
                  disabled={busy}
                  onClick={() => void handleOAuth("google")}
                >
                  <svg aria-hidden="true" className="h-[18px] w-[18px]" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
                    <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
                  </svg>
                  Continuar com Google
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="h-10 w-full justify-center gap-2.5"
                  disabled={busy}
                  onClick={() => void handleOAuth("lovable")}
                >
                  <LovableMark className="h-[18px] w-[18px]" />
                  Continuar com Lovable
                </Button>

                <div className="relative py-2 text-center text-xs text-muted-foreground">
                  <span className="bg-card px-2">ou com e-mail</span>
                </div>
              </div>
            )}

            <form className="space-y-3" onSubmit={(e) => void handleSubmit(e)}>
              {mode === "signup" && (
                <div>
                  <Label htmlFor="auth-name">Nome completo</Label>
                  <Input
                    id="auth-name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Seu nome"
                  />
                </div>
              )}
              <div>
                <Label htmlFor="auth-email">E-mail</Label>
                <Input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@espacoveicoli.com.br"
                />
              </div>
              {mode !== "forgot" && (
                <div>
                  <Label htmlFor="auth-pass">Senha</Label>
                  <Input
                    id="auth-pass"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              )}
              <Button type="submit" className="w-full" disabled={busy}>
                {busy
                  ? "Aguarde..."
                  : mode === "signin"
                    ? "Entrar"
                    : mode === "signup"
                      ? "Criar Conta"
                      : "Enviar link de recuperação"}
              </Button>
            </form>

            <div className="mt-4 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
              {mode === "signin" ? (
                <>
                  <button type="button" className="hover:text-foreground" onClick={() => setMode("signup")}>
                    Criar nova conta
                  </button>
                  <button type="button" className="hover:text-foreground" onClick={() => setMode("forgot")}>
                    Esqueci minha senha
                  </button>
                </>
              ) : (
                <button type="button" className="hover:text-foreground" onClick={() => setMode("signin")}>
                  Já tenho conta — Entrar
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}