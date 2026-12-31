import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/ui/components/toast/Toast";
import { SignUp } from "./SignUp";

// O componente usa o router do Next, que só existe dentro do app.
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

// O jsdom não tem matchMedia, usado pelo ToastProvider.
vi.stubGlobal("matchMedia", () => ({
  matches: true,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
}));

// Sem `globals: true`, o Testing Library não limpa o DOM sozinho entre os testes.
afterEach(cleanup);

// Por enquanto só valida o template: título, campos e botão de envio.
describe("SignUp", () => {
  it("mostra o título, os quatro campos e o botão de criar conta", () => {
    render(<SignUp signUpAction={vi.fn()} />, { wrapper: ToastProvider });

    expect(screen.getByRole("heading", { name: "Criar conta" })).toBeTruthy();
    expect(screen.getByLabelText("Nome completo")).toBeTruthy();
    expect(screen.getByLabelText("E-mail")).toBeTruthy();
    expect(screen.getByLabelText("Senha")).toBeTruthy();
    expect(screen.getByLabelText("Confirmar senha")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Criar conta" })).toBeTruthy();
  });

  it("oferece o caminho de volta para o login", () => {
    render(<SignUp signUpAction={vi.fn()} />, { wrapper: ToastProvider });

    expect(screen.getByRole("link", { name: "Entrar" })).toBeTruthy();
  });
});
