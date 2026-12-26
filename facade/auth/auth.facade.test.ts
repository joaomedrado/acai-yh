// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

// O service é trocado por um falso: o teste da facade não pode depender da internet.
vi.mock("@/service/auth.service", () => ({
  authService: {
    postSignIn: vi.fn(),
    postSignUp: vi.fn(),
    postSignOut: vi.fn(),
    postRefreshToken: vi.fn(),
  },
}));

import { authService } from "@/service/auth.service";
import { authFacade } from "./auth.facade";

const service = vi.mocked(authService);

const token = {
  access_token: "access",
  refresh_token: "refresh",
  expires_at: 1_800_003_600,
  user: { id: "user-1" },
};
const credentials = { email: "ana@email.com", password: "123456" };
const newUser = { ...credentials, data: { full_name: "Ana Souza" } };

beforeEach(() => {
  vi.resetAllMocks();
});

describe("authFacade", () => {
  it("signIn devolve o token quando o servidor autentica", async () => {
    service.postSignIn.mockResolvedValue(Response.json(token));

    await expect(authFacade.signIn(credentials)).resolves.toEqual(token);
  });

  it.each([
    [400, "invalid_credentials"],
    [429, "too_many_requests"],
    [500, "http_error"],
  ])("signIn com status %i lança %s", async (status, code) => {
    service.postSignIn.mockResolvedValue(new Response(null, { status }));

    await expect(authFacade.signIn(credentials)).rejects.toMatchObject({ status, code });
  });

  it("falha de rede e corpo inválido têm códigos próprios", async () => {
    service.postSignIn.mockRejectedValueOnce(new TypeError("fetch failed"));
    await expect(authFacade.signIn(credentials)).rejects.toMatchObject({ code: "network_error" });

    service.postSignIn.mockResolvedValueOnce(new Response("<html>"));
    await expect(authFacade.signIn(credentials)).rejects.toMatchObject({ code: "invalid_body" });
  });

  it.each([
    ["user_already_exists", "user_already_exists"],
    ["weak_password", "weak_password"],
    ["email_address_invalid", "invalid_email"],
    ["signup_disabled", "signup_disabled"],
    ["outro", "invalid_data"],
  ])("signUp com 422 %s lança %s", async (errorCode, code) => {
    service.postSignUp.mockResolvedValue(Response.json({ error_code: errorCode }, { status: 422 }));

    await expect(authFacade.signUp(newUser)).rejects.toMatchObject({ status: 422, code });
  });

  it("signOut com 401 termina sem erro, porque a sessão já acabou", async () => {
    service.postSignOut.mockResolvedValue(new Response(null, { status: 401 }));

    await expect(authFacade.signOut("access")).resolves.toBeUndefined();
  });

  it("refreshToken recusado lança session_expired", async () => {
    service.postRefreshToken.mockResolvedValue(new Response(null, { status: 400 }));

    await expect(authFacade.refreshToken("refresh")).rejects.toMatchObject({
      code: "session_expired",
    });
  });
});
