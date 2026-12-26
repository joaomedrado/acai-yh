import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/toast/toast";
import { SignIn } from "./sign-in";

// O componente usa o router do Next e a Server Action, que só existem dentro do app.
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/actions/auth/auth.actions", () => ({ signInAction: vi.fn() }));

// O jsdom não tem matchMedia, usado pelo ToastProvider.
vi.stubGlobal("matchMedia", () => ({
  matches: true,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
}));

// Sem `globals: true`, o Testing Library não limpa o DOM sozinho entre os testes.
afterEach(cleanup);

// Por enquanto só valida o template: título, campos e botão de envio.
describe("SignIn", () => {
  it("mostra o título, os campos e o botão de entrar", () => {
    render(<SignIn />, { wrapper: ToastProvider });

    expect(screen.getByRole("heading", { name: "Entrar" })).toBeTruthy();
    expect(screen.getByLabelText("Usuário ou e-mail")).toBeTruthy();
    expect(screen.getByLabelText("Senha")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Entrar" })).toBeTruthy();
  });

  it("oferece o caminho para criar conta", () => {
    render(<SignIn />, { wrapper: ToastProvider });

    expect(screen.getByRole("link", { name: "Criar conta" })).toBeTruthy();
  });
});
