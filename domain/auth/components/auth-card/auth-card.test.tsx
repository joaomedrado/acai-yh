import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AuthCard } from "./auth-card";

// Sem `globals: true`, o Testing Library não limpa o DOM sozinho entre os testes.
afterEach(cleanup);

describe("AuthCard", () => {
  it("mostra badge, título, subtítulo, conteúdo e o link do rodapé", () => {
    render(
      <AuthCard
        badge="Bem-vindo de volta"
        title="Entrar"
        subtitle="Use seu usuário ou e-mail para continuar."
        footerText="Ainda não tem conta?"
        linkLabel="Criar conta"
        linkHref="/auth/sign-up"
      >
        <p>Formulário</p>
      </AuthCard>,
    );

    expect(screen.getByText("Bem-vindo de volta")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1, name: "Entrar" })).toBeTruthy();
    expect(screen.getByText("Use seu usuário ou e-mail para continuar.")).toBeTruthy();
    expect(screen.getByText("Formulário")).toBeTruthy();
    expect(screen.getByText(/Ainda não tem conta\?/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Criar conta" }).getAttribute("href")).toBe(
      "/auth/sign-up",
    );
  });
});
