import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ITesteProps } from "@/ui/teste/interface/ITesteProps";
import { AppError } from "@/domain/error/AppError";
import { Teste } from "./Teste";

// connection() só funciona dentro de uma requisição real do Next: aqui vira um falso.
vi.mock("next/server", () => ({
  connection: vi.fn().mockResolvedValue(undefined),
}));

// O use case chega por prop, e aqui é falso: o teste não depende de API nem de rede.
const checkHealth = vi.fn<ITesteProps["checkHealth"]>();

// Teste é async: chamamos como função e renderizamos o elemento já resolvido.
const renderTeste = async () => {
  render(await Teste({ checkHealth }));
};

// Sem `globals: true`, o Testing Library não limpa o DOM sozinho entre os testes.
afterEach(cleanup);

describe("Teste", () => {
  beforeEach(() => {
    checkHealth.mockReset();
  });

  it("mostra o título da tela", async () => {
    checkHealth.mockResolvedValue({ online: true });

    await renderTeste();

    expect(screen.getByRole("heading", { level: 1, name: "Teste de conexão" })).toBeDefined();
  });

  it("mostra 'API online' quando a API está saudável", async () => {
    checkHealth.mockResolvedValue({ online: true });

    await renderTeste();

    expect(screen.getByText("API online")).toBeDefined();
  });

  it("avisa quando a API responde mas não está saudável", async () => {
    checkHealth.mockResolvedValue({ online: false });

    await renderTeste();

    expect(screen.getByText("A API respondeu, mas não está saudável")).toBeDefined();
  });

  it("mostra falha de conexão", async () => {
    checkHealth.mockRejectedValue(new AppError("network_error", "sem rede"));

    await renderTeste();

    expect(screen.getByText("Falha de conexão com o servidor")).toBeDefined();
  });

  it("mostra o status HTTP quando a API responde com erro", async () => {
    checkHealth.mockRejectedValue(new AppError("http_error", "A API respondeu com erro 503"));

    await renderTeste();

    expect(screen.getByText("A API respondeu com erro 503")).toBeDefined();
  });

  it("mostra aviso de resposta inválida", async () => {
    checkHealth.mockRejectedValue(new AppError("invalid_body", "corpo inválido"));

    await renderTeste();

    expect(screen.getByText("O servidor enviou uma resposta inválida")).toBeDefined();
  });

  it("mostra erro inesperado para qualquer outro erro", async () => {
    checkHealth.mockRejectedValue(new Error("bug"));

    await renderTeste();

    expect(screen.getByText("Erro inesperado")).toBeDefined();
  });
});
