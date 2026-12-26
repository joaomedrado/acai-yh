import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { testeFacade } from "@/facade/teste/teste.facade";
import { ApiError } from "@/lib/api-error";
import { Teste } from "./teste";

// connection() só funciona dentro de uma requisição real do Next: aqui vira um falso.
vi.mock("next/server", () => ({
  connection: vi.fn().mockResolvedValue(undefined),
}));

// A facade também é falsa: o teste do componente não depende de API nem de rede.
vi.mock("@/facade/teste/teste.facade", () => ({
  testeFacade: { checkHealth: vi.fn() },
}));

const checkHealth = vi.mocked(testeFacade.checkHealth);

// Teste é async: chamamos como função e renderizamos o elemento já resolvido.
const renderTeste = async () => {
  render(await Teste());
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
    checkHealth.mockRejectedValue(new ApiError(0, "network_error", "sem rede"));

    await renderTeste();

    expect(screen.getByText("Falha de conexão com o servidor")).toBeDefined();
  });

  it("mostra o status HTTP quando a API responde com erro", async () => {
    checkHealth.mockRejectedValue(new ApiError(503, "http_error", "erro"));

    await renderTeste();

    expect(screen.getByText("A API respondeu com erro 503")).toBeDefined();
  });

  it("mostra aviso de resposta inválida", async () => {
    checkHealth.mockRejectedValue(new ApiError(0, "invalid_body", "corpo inválido"));

    await renderTeste();

    expect(screen.getByText("O servidor enviou uma resposta inválida")).toBeDefined();
  });

  it("mostra erro inesperado para qualquer outro erro", async () => {
    checkHealth.mockRejectedValue(new Error("bug"));

    await renderTeste();

    expect(screen.getByText("Erro inesperado")).toBeDefined();
  });
});
