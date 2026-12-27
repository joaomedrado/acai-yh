// @vitest-environment node
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { authFacade } from "@/facade/auth/auth.facade";
import type { IToken } from "@/interface/auth/server/IToken";
import { ApiError } from "@/lib/api-error";
import { session } from "@/lib/session";
import { proxy } from "./proxy";

vi.mock("@/facade/auth/auth.facade", () => ({
  authFacade: { refreshToken: vi.fn() },
}));

const nowSeconds = () => Math.floor(Date.now() / 1000);

const makeToken = (expiresInSeconds: number, refreshToken = "refresh-1"): IToken => ({
  access_token: "access-1",
  refresh_token: refreshToken,
  expires_at: nowSeconds() + expiresInSeconds,
  user: { id: "user-1" },
});

const makeRequest = (token?: IToken): NextRequest => {
  const headers = new Headers();
  if (token) {
    headers.set(
      "cookie",
      `${session.nome}=${encodeURIComponent(session.serializar(token))}`,
    );
  }

  return new NextRequest("http://localhost/qualquer-rota", { headers });
};

// NextResponse.next() sinaliza "siga adiante" com este header.
const passedThrough = (response: Response): boolean =>
  response.headers.get("x-middleware-next") === "1";

afterEach(() => {
  vi.resetAllMocks();
});

describe("proxy", () => {
  it("sem sessão em rota pública, deixa passar sem tentar renovar", async () => {
    const response = await proxy(makeRequest());

    expect(passedThrough(response)).toBe(true);
    expect(authFacade.refreshToken).not.toHaveBeenCalled();
  });

  it("token longe de expirar: deixa passar sem renovar", async () => {
    const response = await proxy(makeRequest(makeToken(3000)));

    expect(passedThrough(response)).toBe(true);
    expect(authFacade.refreshToken).not.toHaveBeenCalled();
  });

  it("token perto de expirar: renova com o refresh token e grava o par novo", async () => {
    const renewed: IToken = { ...makeToken(3600, "refresh-2"), access_token: "access-2" };
    vi.mocked(authFacade.refreshToken).mockResolvedValue(renewed);
    const request = makeRequest(makeToken(300));

    const response = await proxy(request);

    expect(authFacade.refreshToken).toHaveBeenCalledWith("refresh-1");
    expect(passedThrough(response)).toBe(true);
    // Na resposta (navegador)...
    expect(session.interpretar(response.cookies.get(session.nome)?.value)).toEqual(renewed);
    // ...e na requisição em andamento (a página que renderiza agora).
    expect(session.interpretar(request.cookies.get(session.nome)?.value)).toEqual(renewed);
  });

  it("cookie com HttpOnly e SameSite=Lax", async () => {
    vi.mocked(authFacade.refreshToken).mockResolvedValue(makeToken(3600, "refresh-2"));

    const response = await proxy(makeRequest(makeToken(300)));
    const cookie = response.cookies.get(session.nome);

    expect(cookie?.httpOnly).toBe(true);
    expect(cookie?.sameSite).toBe("lax");
    expect(cookie?.path).toBe("/");
  });

  it("refresh token recusado: apaga o cookie", async () => {
    vi.mocked(authFacade.refreshToken).mockRejectedValue(
      new ApiError(400, "session_expired", "Sua sessão expirou. Entre novamente."),
    );

    const response = await proxy(makeRequest(makeToken(-60)));

    expect(passedThrough(response)).toBe(true);
    expect(response.cookies.get(session.nome)?.value).toBe("");
  });

  it("falha passageira (rede): mantém o cookie e deixa passar", async () => {
    vi.mocked(authFacade.refreshToken).mockRejectedValue(
      new ApiError(0, "network_error", "Não foi possível conectar ao servidor."),
    );

    const response = await proxy(makeRequest(makeToken(300)));

    expect(passedThrough(response)).toBe(true);
    expect(response.cookies.get(session.nome)).toBeUndefined();
  });

  it("cookie corrompido é tratado como sem sessão", async () => {
    const request = new NextRequest("http://localhost/x", {
      headers: { cookie: `${session.nome}=lixo` },
    });

    const response = await proxy(request);

    expect(passedThrough(response)).toBe(true);
    expect(authFacade.refreshToken).not.toHaveBeenCalled();
  });
});
