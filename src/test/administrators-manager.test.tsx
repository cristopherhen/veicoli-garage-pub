import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdministratorsManager } from "@/components/erp/AdministratorsManager";

const mocks = vi.hoisted(() => ({ list: vi.fn(), add: vi.fn(), success: vi.fn(), error: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/administrators.functions", () => ({ listAdministrators: mocks.list, addAdministrator: mocks.add }));
vi.mock("sonner", () => ({ toast: { success: mocks.success, error: mocks.error } }));

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  render(<QueryClientProvider client={client}><AdministratorsManager currentUserId="current-admin" /></QueryClientProvider>);
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.list.mockResolvedValue([{ user_id: "current-admin", email: "admin@empresa.com.br", full_name: "Administrador", granted_at: "2026-12-08T04:00:00Z" }]);
  mocks.add.mockResolvedValue({ created: true });
});
afterEach(cleanup);

describe("Administrator grants", () => {
  it("does not grant access until the administrator confirms", async () => {
    setup();
    fireEvent.change(screen.getByLabelText("E-mail da conta cadastrada"), { target: { value: "pessoa@empresa.com.br" } });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar administrador" }));
    expect(mocks.add).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(mocks.add).not.toHaveBeenCalled();
  });

  it("grants access to the exact normalized email after confirmation and reads back the list", async () => {
    setup();
    fireEvent.change(screen.getByLabelText("E-mail da conta cadastrada"), { target: { value: "Pessoa@Empresa.com.br" } });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar administrador" }));
    mocks.list.mockResolvedValue([{ user_id: "new-admin", email: "pessoa@empresa.com.br", full_name: "Nova pessoa", granted_at: "2026-12-08T04:00:00Z" }]);
    fireEvent.click(screen.getByRole("button", { name: "Confirmar administrador" }));
    await waitFor(() => expect(mocks.add).toHaveBeenCalledWith({ data: { email: "pessoa@empresa.com.br" } }));
    await waitFor(() => expect(screen.getByText("Nova pessoa")).toBeInTheDocument());
  });

  it("keeps the list unchanged when an account has not confirmed its email", async () => {
    mocks.add.mockRejectedValue(new Error("Esta conta precisa confirmar o e-mail antes de receber acesso administrativo."));
    setup();
    fireEvent.change(screen.getByLabelText("E-mail da conta cadastrada"), { target: { value: "pendente@empresa.com.br" } });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar administrador" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar administrador" }));
    await waitFor(() => expect(mocks.error).toHaveBeenCalled());
    expect(mocks.list).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  });
});