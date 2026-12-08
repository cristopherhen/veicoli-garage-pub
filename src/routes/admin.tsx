import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Car, Wine, Wallet, Trophy, ShieldAlert } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { VehiclesManager } from "@/components/erp/VehiclesManager";
import { PubManager } from "@/components/erp/PubManager";
import { FinanceManager } from "@/components/erp/FinanceManager";
import { AdministratorsManager } from "@/components/erp/AdministratorsManager";
import { formatBRL } from "@/lib/format";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "ERP Administrativo — Espaço Veicoli & Pub" },
      { name: "description", content: "Painel ERP do Espaço Veicoli: estoque, pub, pedidos e financeiro." },
      { property: "og:title", content: "ERP Administrativo — Espaço Veicoli" },
      { property: "og:description", content: "Gestão completa da concessionária e do pub." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminErpPage,
});

function AdminErpPage() {
  const { user, isStaff, roles, loading } = useAuth();
  const isAdmin = roles.includes("admin");

  const { data: vehicles = [] } = useQuery({
    queryKey: ["vehicles", "erp"],
    enabled: isStaff,
    queryFn: async () => {
      const { data, error } = await supabase.from("vehicles").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: pubItems = [] } = useQuery({
    queryKey: ["pub_items", "erp"],
    enabled: isStaff,
    queryFn: async () => {
      const { data, error } = await supabase.from("pub_items").select("*").order("category", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const { data: pubOrders = [] } = useQuery({
    queryKey: ["pub_orders", "erp"],
    enabled: isStaff,
    queryFn: async () => {
      const { data, error } = await supabase.from("pub_orders").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ["erp_transactions", "erp"],
    enabled: isStaff,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("erp_transactions")
        .select("*")
        .order("transaction_date", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  if (loading) {
    return <div className="mx-auto max-w-7xl px-4 py-16 text-center text-muted-foreground">Verificando acesso...</div>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="font-display text-4xl font-bold uppercase">Área Restrita ERP</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Faça login com sua conta da equipe Espaço Veicoli para gerenciar o estoque, o pub e o financeiro.
        </p>
        <Button asChild className="mt-6">
          <Link to="/login">Ir para o Login</Link>
        </Button>
      </div>
    );
  }

  if (!isStaff) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-pub-amber" />
        <h1 className="mt-3 font-display text-3xl font-bold uppercase">Aguardando Permissão de Administrador</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Você entrou como <strong>{user.email}</strong>, mas esta conta ainda não possui o papel{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 text-xs">admin</code> na tabela{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 text-xs">user_roles</code>.
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          Adicione seu usuário como <strong>admin</strong> no painel Backend (tabela <code>user_roles</code>) para liberar o ERP.
        </p>
      </div>
    );
  }

  const availableVehicles = vehicles.filter((v) => v.status === "available");
  const stockValue = availableVehicles.reduce((sum, v) => sum + Number(v.price), 0);
  const openOrders = pubOrders.filter((o) => !["paid", "cancelled"].includes(o.status)).length;
  const soldVehicles = vehicles.filter((v) => v.status === "sold");
  const income = transactions.filter((t) => t.type === "income").reduce((s, t) => s + Number(t.amount), 0);
  const expense = transactions.filter((t) => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0);
  const netBalance = income - expense;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight sm:text-5xl">
          ERP Espaço Veicoli & Pub
        </h1>
        <p className="text-sm text-muted-foreground">
          Logado como {user.email} · Rua Paulo Setúbal, 36
        </p>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between text-xs uppercase text-muted-foreground">
            <span>Valor em Estoque</span>
            <Car className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold">{formatBRL(stockValue)}</p>
          <p className="text-xs text-muted-foreground">{availableVehicles.length} veículos disponíveis</p>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between text-xs uppercase text-muted-foreground">
            <span>Pedidos Pub Abertos</span>
            <Wine className="h-4 w-4 text-pub-amber" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-pub-amber">{openOrders}</p>
          <p className="text-xs text-muted-foreground">{pubItems.length} itens no cardápio</p>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between text-xs uppercase text-muted-foreground">
            <span>Saldo Financeiro</span>
            <Wallet className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold">{formatBRL(netBalance)}</p>
          <p className="text-xs text-muted-foreground">Receitas: {formatBRL(income)}</p>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between text-xs uppercase text-muted-foreground">
            <span>Veículos Vendidos</span>
            <Trophy className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold">{soldVehicles.length}</p>
          <p className="text-xs text-muted-foreground">{vehicles.length} veículos no registro</p>
        </div>
      </div>

      <Tabs defaultValue="vehicles" className="space-y-6">
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 sm:w-auto">
          <TabsTrigger value="vehicles">Estoque de Veículos</TabsTrigger>
          <TabsTrigger value="pub">Pub & Pedidos</TabsTrigger>
          <TabsTrigger value="finance">Financeiro</TabsTrigger>
          {isAdmin && <TabsTrigger value="administrators">Administradores</TabsTrigger>}
        </TabsList>

        <TabsContent value="vehicles">
          <VehiclesManager vehicles={vehicles} />
        </TabsContent>
        <TabsContent value="pub">
          <PubManager items={pubItems} orders={pubOrders} />
        </TabsContent>
        <TabsContent value="finance">
          <FinanceManager transactions={transactions} />
        </TabsContent>
        {isAdmin && <TabsContent value="administrators"><AdministratorsManager currentUserId={user.id} /></TabsContent>}
      </Tabs>
    </div>
  );
}