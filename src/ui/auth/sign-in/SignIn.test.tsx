import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/ui/components/toast/Toast";
import { SignIn } from "./SignIn";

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
describe("SignIn", () => {
  it("mostra o título, os campos e o botão de entrar", () => {
    render(<SignIn signInAction={vi.fn()} />, { wrapper: ToastProvider });

    expect(screen.getByRole("heading", { name: "Entrar" })).toBeTruthy();
    expect(screen.getByLabelText("E-mail")).toBeTruthy();
    expect(screen.getByLabelText("Senha")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Entrar" })).toBeTruthy();
  });

  it("oferece o caminho para criar conta", () => {
    render(<SignIn signInAction={vi.fn()} />, { wrapper: ToastProvider });

    expect(screen.getByRole("link", { name: "Criar conta" })).toBeTruthy();
  });
});
