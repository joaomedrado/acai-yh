// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

// O service é trocado por um falso: o teste da facade não pode depender da internet.
vi.mock("@/service/teste.service", () => ({
  testeService: { getHealth: vi.fn() },
}));

import { ApiError } from "@/lib/api-error";
import { testeService } from "@/service/teste.service";
import { testeFacade } from "./teste.facade";

const getHealth = vi.mocked(testeService.getHealth);

describe("testeFacade.checkHealth", () => {
  beforeEach(() => {
    getHealth.mockReset();
  });

  it("devolve online true quando a API responde status ok", async () => {
    getHealth.mockResolvedValue(Response.json({ status: "ok" }));

    await expect(testeFacade.checkHealth()).resolves.toEqual({ online: true });
  });

  it("devolve online false quando o status não é ok", async () => {
    getHealth.mockResolvedValue(Response.json({ status: "degraded" }));

    await expect(testeFacade.checkHealth()).resolves.toEqual({ online: false });
  });

  it("devolve online false quando o JSON não traz o campo status", async () => {
    getHealth.mockResolvedValue(Response.json({ outro: 1 }));

    await expect(testeFacade.checkHealth()).resolves.toEqual({ online: false });
  });

  it("lança ApiError de rede quando a promise do fetch é rejeitada", async () => {
    getHealth.mockRejectedValue(new TypeError("fetch failed"));

    await expect(testeFacade.checkHealth()).rejects.toMatchObject({
      status: 0,
      code: "network_error",
    });
  });

  it("lança ApiError http, que NÃO rejeita a promise do fetch", async () => {
    getHealth.mockResolvedValue(new Response(null, { status: 500 }));

    await expect(testeFacade.checkHealth()).rejects.toMatchObject({
      status: 500,
      code: "http_error",
    });
  });

  it("lança ApiError quando o corpo não é JSON", async () => {
    getHealth.mockResolvedValue(new Response("<html>erro</html>", { status: 200 }));

    await expect(testeFacade.checkHealth()).rejects.toMatchObject({
      status: 0,
      code: "invalid_body",
    });
  });

  it("o erro lançado é uma instância de ApiError", async () => {
    getHealth.mockRejectedValue(new TypeError("fetch failed"));

    await expect(testeFacade.checkHealth()).rejects.toBeInstanceOf(ApiError);
  });
});
