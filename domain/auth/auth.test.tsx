import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Auth } from "./auth";

// Sem `globals: true`, o Testing Library não limpa o DOM sozinho entre os testes.
afterEach(cleanup);

// A casca só monta o carrossel e o painel; o formulário (SignIn ou SignUp) vem da rota, via children.
describe("Auth", () => {
  it("mostra o carrossel de destaques e o conteúdo recebido", () => {
    render(
      <Auth>
        <p>Conteúdo da rota</p>
      </Auth>,
    );

    expect(screen.getByRole("region", { name: "Destaques" })).toBeTruthy();
    expect(screen.getByText("Conteúdo da rota")).toBeTruthy();
  });
});
