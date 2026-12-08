import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { RefreshCw, ShieldCheck, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { administratorEmailSchema } from "@/lib/administrator-access";
import { addAdministrator, listAdministrators } from "@/lib/administrators.functions";

export function AdministratorsManager({ currentUserId }: { currentUserId: string }) {
  const [email, setEmail] = useState("");
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const list = useServerFn(listAdministrators);
  const add = useServerFn(addAdministrator);
  const queryKey = ["erp-administrators", currentUserId];
  const administrators = useQuery({ queryKey, queryFn: () => list(), retry: false });
  const mutation = useMutation({
    mutationFn: (selectedEmail: string) => add({ data: { email: selectedEmail } }),
    onSuccess: ({ created }) => {
      toast.success(created ? "Administrador adicionado." : "Esta conta já é administradora.");
      setPendingEmail(null);
      setEmail("");
      void queryClient.invalidateQueries({ queryKey });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Não foi possível adicionar o administrador."),
  });

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold uppercase">Administradores</h2>
        <Button variant="outline" size="icon" aria-label="Atualizar administradores" title="Atualizar administradores" disabled={administrators.isFetching} onClick={() => void administrators.refetch()}>
          <RefreshCw className={`h-4 w-4 ${administrators.isFetching ? "motion-safe:animate-spin" : ""}`} />
        </Button>
      </div>

      <form className="space-y-3 border-b border-border pb-6" onSubmit={(event) => {
        event.preventDefault();
        const result = administratorEmailSchema.safeParse({ email });
        if (!result.success) {
          toast.error("Informe um e-mail válido.");
          return;
        }
        mutation.reset();
        setPendingEmail(result.data.email);
      }}>
        <Label htmlFor="administrator-email">E-mail da conta cadastrada</Label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Input id="administrator-email" type="email" autoComplete="email" maxLength={254} required value={email} disabled={mutation.isPending} onChange={(event) => setEmail(event.target.value)} placeholder="nome@empresa.com.br" className="min-w-0 sm:max-w-md" />
          <Button type="submit" disabled={mutation.isPending} className="gap-2"><UserPlus className="h-4 w-4" />Adicionar administrador</Button>
        </div>
      </form>

      {administrators.isPending ? <p role="status" className="text-sm text-muted-foreground">Carregando administradores...</p> : administrators.isError ? (
        <div role="alert" className="space-y-3 text-sm text-destructive">
          <p>{administrators.error.message}</p>
          <Button variant="outline" onClick={() => void administrators.refetch()}>Tentar novamente</Button>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {administrators.data.map((administrator) => (
            <li key={administrator.user_id} className="flex items-start gap-3 py-4">
              <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-primary" />
              <div className="min-w-0 flex-1">
                <p className="break-words font-medium">{administrator.full_name || administrator.email}{administrator.user_id === currentUserId && <span className="ml-2 text-xs text-muted-foreground">(você)</span>}</p>
                {administrator.full_name && <p className="break-all text-sm text-muted-foreground">{administrator.email}</p>}
                <p className="mt-1 text-xs text-muted-foreground">Administrador desde {new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo" }).format(new Date(administrator.granted_at))}</p>
              </div>
            </li>
          ))}
          {administrators.data.length === 0 && <li className="py-4 text-sm text-muted-foreground">Nenhum administrador encontrado.</li>}
        </ul>
      )}

      <AlertDialog open={pendingEmail !== null} onOpenChange={(open) => { if (!open && !mutation.isPending) setPendingEmail(null); }}>
        <AlertDialogContent className="max-w-[calc(100%-2rem)] sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Liberar acesso administrativo?</AlertDialogTitle>
            <AlertDialogDescription className="break-words"><strong>{pendingEmail}</strong> terá acesso ao estoque, pub, financeiro e à inclusão de outros administradores. A conta precisa existir e ter o e-mail confirmado.</AlertDialogDescription>
          </AlertDialogHeader>
          {mutation.isError && <p role="alert" className="text-sm text-destructive">{mutation.error.message}</p>}
          <AlertDialogFooter className="gap-2">
            <Button variant="outline" disabled={mutation.isPending} onClick={() => setPendingEmail(null)}>Cancelar</Button>
            <Button disabled={mutation.isPending} onClick={() => { if (pendingEmail) mutation.mutate(pendingEmail); }}>{mutation.isPending ? "Adicionando..." : "Confirmar administrador"}</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}