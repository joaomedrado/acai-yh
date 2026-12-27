import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AuthCard } from "./auth-card";

// Sem `globals: true`, o Testing Library não limpa o DOM sozinho entre os testes.
afterEach(cleanup);

describe("AuthCard", () => {
  it("mostra título, subtítulo, conteúdo e o link do rodapé", () => {
    render(
      <AuthCard
        title="Entrar"
        subtitle="Use seu e-mail para continuar."
        footerText="Ainda não tem conta?"
        linkLabel="Criar conta"
        linkHref="/auth/sign-up"
      >
        <p>Formulário</p>
      </AuthCard>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Entrar" })).toBeTruthy();
    expect(screen.getByText("Use seu e-mail para continuar.")).toBeTruthy();
    expect(screen.getByText("Formulário")).toBeTruthy();
    expect(screen.getByText(/Ainda não tem conta\?/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Criar conta" }).getAttribute("href")).toBe(
      "/auth/sign-up",
    );
    expect(screen.queryByRole("link", { name: "Voltar" })).toBeNull();
  });

  it("com backHref, mostra o voltar e a ação", () => {
    render(
      <AuthCard
        title="Criar conta"
        subtitle="Preencha os dados."
        footerText="Já tem conta?"
        linkLabel="Entrar"
        linkHref="/auth/sign-in"
        backHref="/auth/sign-in"
        action={{ type: "submit", children: "Criar conta" }}
      >
        <p>Formulário</p>
      </AuthCard>,
    );

    expect(screen.getByRole("link", { name: "Voltar" }).getAttribute("href")).toBe("/auth/sign-in");
    expect(screen.getByRole("button", { name: "Criar conta" })).toBeTruthy();
  });
});
