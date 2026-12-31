import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Auth } from "./Auth";

const route = vi.hoisted(() => ({ pathname: "" }));

vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));

beforeEach(() => {
  route.pathname = "/auth/sign-in";
});

// Sem `globals: true`, o Testing Library não limpa o DOM sozinho entre os testes.
afterEach(cleanup);

const content = (
  <Auth>
    <p>Conteúdo da rota</p>
  </Auth>
);

// O CSS posiciona a folha pelo data-stage do main.
const stage = () => screen.getByRole("main").dataset.stage;

// A casca só monta o carrossel e a folha; o formulário (SignIn ou SignUp) vem da rota, via children.
describe("Auth", () => {
  it("mostra o carrossel de destaques e o conteúdo recebido", () => {
    render(content);

    expect(screen.getByRole("region", { name: "Destaques" })).toBeTruthy();
    expect(screen.getByText("Conteúdo da rota")).toBeTruthy();
  });

  it("no login, começa na abertura e mostra a folha ao tocar em Começar", () => {
    render(content);
    expect(stage()).toBe("welcome");

    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    expect(stage()).toBe("half");
  });

  it("no cadastro, a folha começa cobrindo a tela", () => {
    route.pathname = "/auth/sign-up";
    render(content);

    expect(stage()).toBe("full");
  });

  it("ao voltar do cadastro, vai para o login, e não para a abertura", () => {
    route.pathname = "/auth/sign-up";
    const { rerender } = render(content);

    route.pathname = "/auth/sign-in";
    rerender(
      <Auth>
        <p>Login</p>
      </Auth>,
    );

    expect(stage()).toBe("half");
  });
});
