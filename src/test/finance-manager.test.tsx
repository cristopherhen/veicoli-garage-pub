import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FinanceManager } from "@/components/erp/FinanceManager";
import type { Tables } from "@/integrations/supabase/types";

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  insert: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: mocks.from } }));
vi.mock("sonner", () => ({ toast: { success: mocks.success, error: mocks.error } }));

const transaction: Tables<"erp_transactions"> = {
  id: "tx-1",
  type: "income",
  category: "vehicle_sale",
  description: "Venda Corolla XEi",
  amount: 89900,
  transaction_date: "2026-12-05",
  created_at: "2026-12-05T07:00:00Z",
};

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  const invalidate = vi.spyOn(client, "invalidateQueries");
  render(
    <QueryClientProvider client={client}>
      <FinanceManager transactions={[transaction]} />
    </QueryClientProvider>,
  );
  return invalidate;
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.from.mockReturnValue({ insert: mocks.insert });
  mocks.insert.mockResolvedValue({ error: null });
});
afterEach(cleanup);

describe("Financeiro do ERP sem leads", () => {
  it("não oferece nenhuma tela de leads", () => {
    setup();
    expect(screen.queryByText(/leads/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/interessado/i)).not.toBeInTheDocument();
    expect(mocks.from).not.toHaveBeenCalledWith("vehicle_leads");
  });

  it("mantém o lançamento registrado na tabela", () => {
    setup();
    expect(screen.getByText("Venda Corolla XEi")).toBeInTheDocument();
    expect(screen.getByText(/89.900/)).toBeInTheDocument();
  });

  it("grava um novo lançamento apenas em erp_transactions", async () => {
    const invalidate = setup();
    fireEvent.change(screen.getByPlaceholderText(/Venda Corolla XEi \/ Insumos Bar/), {
      target: { value: "Insumos Bar" },
    });
    fireEvent.change(document.querySelector('input[type="number"]') as HTMLInputElement, {
      target: { value: "320.5" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar lançamento" }));

    await waitFor(() => expect(mocks.insert).toHaveBeenCalled());
    expect(mocks.insert).toHaveBeenCalledWith({
      type: "income",
      category: "vehicle_sale",
      description: "Insumos Bar",
      amount: 320.5,
    });
    expect(mocks.from).toHaveBeenCalledTimes(1);
    expect(mocks.from).toHaveBeenCalledWith("erp_transactions");
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["erp_transactions"] });
    expect(screen.queryByText(/leads/i)).not.toBeInTheDocument();
  });

  it("mostra aviso quando não há lançamentos", () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <FinanceManager transactions={[]} />
      </QueryClientProvider>,
    );
    expect(screen.getByText("Nenhum lançamento registrado ainda.")).toBeInTheDocument();
  });
});
