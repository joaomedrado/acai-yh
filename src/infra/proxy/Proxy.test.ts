// @vitest-environment node
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SessionEntity } from "@/domain/auth/SessionEntity";
import { AppError } from "@/domain/error/AppError";
import { refreshTokenUseCase } from "@/infra/di/AuthDependencies";
import { sessionCookie } from "@/infra/cookie/SessionCookie";
import { proxy } from "./Proxy";

vi.mock("@/infra/di/AuthDependencies", () => ({
  refreshTokenUseCase: { refreshToken: vi.fn() },
}));

const nowSeconds = () => Math.floor(Date.now() / 1000);

const makeSession = (expiresInSeconds: number, refreshToken = "refresh-1"): SessionEntity =>
  new SessionEntity("access-1", refreshToken, nowSeconds() + expiresInSeconds, "user-1");

const makeRequest = (session?: SessionEntity): NextRequest => {
  const headers = new Headers();
  if (session) {
    headers.set(
      "cookie",
      `${sessionCookie.nome}=${encodeURIComponent(sessionCookie.serializar(session))}`,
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
    expect(refreshTokenUseCase.refreshToken).not.toHaveBeenCalled();
  });

  it("token longe de expirar: deixa passar sem renovar", async () => {
    const response = await proxy(makeRequest(makeSession(3000)));

    expect(passedThrough(response)).toBe(true);
    expect(refreshTokenUseCase.refreshToken).not.toHaveBeenCalled();
  });

  it("token perto de expirar: renova com o refresh token e grava o par novo", async () => {
    const renewed = new SessionEntity("access-2", "refresh-2", nowSeconds() + 3600, "user-1");
    vi.mocked(refreshTokenUseCase.refreshToken).mockResolvedValue(renewed);
    const value = sessionCookie.serializar(renewed);
    const request = makeRequest(makeSession(300));

    const response = await proxy(request);

    expect(refreshTokenUseCase.refreshToken).toHaveBeenCalledWith(expect.objectContaining({ refreshToken: "refresh-1" }));
    expect(passedThrough(response)).toBe(true);
    // Na resposta (navegador)...
    expect(response.cookies.get(sessionCookie.nome)?.value).toBe(value);
    // ...e na requisição em andamento (a página que renderiza agora).
    expect(request.cookies.get(sessionCookie.nome)?.value).toBe(value);
  });

  it("cookie com HttpOnly e SameSite=Lax", async () => {
    vi.mocked(refreshTokenUseCase.refreshToken).mockResolvedValue(makeSession(3600, "refresh-2"));

    const response = await proxy(makeRequest(makeSession(300)));
    const cookie = response.cookies.get(sessionCookie.nome);

    expect(cookie?.httpOnly).toBe(true);
    expect(cookie?.sameSite).toBe("lax");
    expect(cookie?.path).toBe("/");
  });

  it("refresh token recusado: apaga o cookie", async () => {
    vi.mocked(refreshTokenUseCase.refreshToken).mockRejectedValue(
      new AppError("session_expired", "Sua sessão expirou. Entre novamente."),
    );

    const response = await proxy(makeRequest(makeSession(-60)));

    expect(passedThrough(response)).toBe(true);
    expect(response.cookies.get(sessionCookie.nome)?.value).toBe("");
  });

  it("falha passageira (rede): mantém o cookie e deixa passar", async () => {
    vi.mocked(refreshTokenUseCase.refreshToken).mockRejectedValue(
      new AppError("network_error", "Não foi possível conectar ao servidor."),
    );

    const response = await proxy(makeRequest(makeSession(300)));

    expect(passedThrough(response)).toBe(true);
    expect(response.cookies.get(sessionCookie.nome)).toBeUndefined();
  });

  it("cookie corrompido é tratado como sem sessão", async () => {
    const request = new NextRequest("http://localhost/x", {
      headers: { cookie: `${sessionCookie.nome}=lixo` },
    });

    const response = await proxy(request);

    expect(passedThrough(response)).toBe(true);
    expect(refreshTokenUseCase.refreshToken).not.toHaveBeenCalled();
  });
});
