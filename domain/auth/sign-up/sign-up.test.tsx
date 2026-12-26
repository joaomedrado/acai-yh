import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/toast/toast";
import { SignUp } from "./sign-up";

// O componente usa o router do Next e a Server Action, que só existem dentro do app.
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/actions/auth/auth.actions", () => ({ signUpAction: vi.fn() }));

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
    render(<SignUp />, { wrapper: ToastProvider });

    expect(screen.getByRole("heading", { name: "Criar conta" })).toBeTruthy();
    expect(screen.getByLabelText("Nome completo")).toBeTruthy();
    expect(screen.getByLabelText("E-mail")).toBeTruthy();
    expect(screen.getByLabelText("Senha")).toBeTruthy();
    expect(screen.getByLabelText("Confirmar senha")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Criar conta" })).toBeTruthy();
  });

  it("oferece o caminho de volta para o login", () => {
    render(<SignUp />, { wrapper: ToastProvider });

    expect(screen.getByRole("link", { name: "Entrar" })).toBeTruthy();
  });
});
