import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PubManager } from "@/components/erp/PubManager";
import type { Tables } from "@/integrations/supabase/types";

const mocks = vi.hoisted(() => ({ from: vi.fn(), remove: vi.fn(), eq: vi.fn(), select: vi.fn(), success: vi.fn(), error: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: mocks.from } }));
vi.mock("sonner", () => ({ toast: { success: mocks.success, error: mocks.error } }));

const order: Tables<"pub_orders"> = {
  id: "order-123", customer_name: "Cliente de teste", table_number: "Mesa 2", status: "paid",
  total_amount: 50, notes: "", items: [], created_at: "2026-12-05T07:00:00Z", updated_at: "2026-12-05T07:00:00Z",
};

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  const invalidate = vi.spyOn(client, "invalidateQueries");
  render(<QueryClientProvider client={client}><PubManager items={[]} orders={[order]} /></QueryClientProvider>);
  fireEvent.click(screen.getByRole("button", { name: "Apagar pedido de Cliente de teste" }));
  return invalidate;
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.from.mockReturnValue({ delete: mocks.remove });
  mocks.remove.mockReturnValue({ eq: mocks.eq });
  mocks.eq.mockReturnValue({ select: mocks.select });
  mocks.select.mockResolvedValue({ data: [{ id: order.id }], error: null });
});
afterEach(cleanup);

describe("Exclusão de pedidos do pub", () => {
  it("não apaga ao abrir a confirmação ou cancelar", () => {
    setup();
    expect(mocks.remove).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(mocks.remove).not.toHaveBeenCalled();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("apaga somente o pedido confirmado e atualiza a lista sem alterar o caixa", async () => {
    const invalidate = setup();
    fireEvent.click(screen.getByRole("button", { name: /^Apagar pedido$/ }));
    await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: ["pub_orders"] }));
    expect(mocks.from).toHaveBeenCalledTimes(1);
    expect(mocks.from).toHaveBeenCalledWith("pub_orders");
    expect(mocks.eq).toHaveBeenCalledWith("id", "order-123");
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("mantém a confirmação aberta se a exclusão falhar", async () => {
    mocks.select.mockResolvedValue({ data: null, error: new Error("Falha de conexão") });
    const invalidate = setup();
    fireEvent.click(screen.getByRole("button", { name: /^Apagar pedido$/ }));
    await waitFor(() => expect(mocks.error).toHaveBeenCalledWith("Falha de conexão"));
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(invalidate).not.toHaveBeenCalled();
  });

  it("não anuncia sucesso quando nenhum pedido foi excluído", async () => {
    mocks.select.mockResolvedValue({ data: [], error: null });
    setup();
    fireEvent.click(screen.getByRole("button", { name: /^Apagar pedido$/ }));
    await waitFor(() => expect(mocks.error).toHaveBeenCalled());
    expect(mocks.success).not.toHaveBeenCalled();
  });
});