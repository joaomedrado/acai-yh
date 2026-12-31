// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

// O service é trocado por um falso: o teste da facade não pode depender da internet.
vi.mock("@/infra/api/auth/AuthService", () => ({
  authService: {
    postSignIn: vi.fn(),
    postSignUp: vi.fn(),
    postVerifyCode: vi.fn(),
    postResendCode: vi.fn(),
    postSignOut: vi.fn(),
    postRefreshToken: vi.fn(),
  },
}));

import { SignInEntity } from "@/domain/auth/SignInEntity";
import { SignUpEntity } from "@/domain/auth/SignUpEntity";
import { authService } from "@/infra/api/auth/AuthService";
import { authFacade } from "./AuthFacade";

const service = vi.mocked(authService);

const token = {
  access_token: "access",
  refresh_token: "refresh",
  expires_at: 1_800_003_600,
  user: { id: "user-1" },
};
// O mesmo token, no formato do app.
const session = {
  accessToken: "access",
  refreshToken: "refresh",
  expiresAt: 1_800_003_600,
  userId: "user-1",
};
const credentials = SignInEntity.validar({ email: "ana@email.com", password: "123456" });
const newUser = SignUpEntity.validar({
  fullName: "Ana Souza",
  email: "ana@email.com",
  password: "123456",
  confirmPassword: "123456",
});
const code = "482913";

beforeEach(() => {
  vi.resetAllMocks();
});

describe("authFacade", () => {
  it("signIn devolve a sessão quando o servidor autentica", async () => {
    service.postSignIn.mockResolvedValue(Response.json(token));

    await expect(authFacade.signIn(credentials)).resolves.toMatchObject(session);
    expect(service.postSignIn).toHaveBeenCalledWith({ email: "ana@email.com", password: "123456" });
  });

  it.each([
    [400, "invalid_credentials"],
    [429, "too_many_requests"],
    [500, "http_error"],
  ])("signIn com status %i lança %s", async (status, expected) => {
    service.postSignIn.mockResolvedValue(new Response(null, { status }));

    await expect(authFacade.signIn(credentials)).rejects.toMatchObject({ code: expected });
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

    await expect(authFacade.signUp(newUser)).rejects.toMatchObject({ code });
  });

  it("signIn com a senha certa e a conta sem ativar lança email_not_confirmed", async () => {
    service.postSignIn.mockResolvedValue(
      Response.json({ error_code: "email_not_confirmed" }, { status: 400 }),
    );

    await expect(authFacade.signIn(credentials)).rejects.toMatchObject({
      code: "email_not_confirmed",
    });
  });

  it("signUp devolve a sessão quando o Supabase já cria a sessão", async () => {
    service.postSignUp.mockResolvedValue(Response.json(token));

    await expect(authFacade.signUp(newUser)).resolves.toMatchObject(session);
    expect(service.postSignUp).toHaveBeenCalledWith({
      email: "ana@email.com",
      password: "123456",
      data: { full_name: "Ana Souza" },
    });
  });

  it("signUp devolve null quando a conta espera o código", async () => {
    service.postSignUp.mockResolvedValue(Response.json({ id: "user-1", identities: [{}] }));

    await expect(authFacade.signUp(newUser)).resolves.toBeNull();
  });

  it("signUp com 200 e sem identidades lança user_already_exists", async () => {
    service.postSignUp.mockResolvedValue(Response.json({ id: "user-1", identities: [] }));

    await expect(authFacade.signUp(newUser)).rejects.toMatchObject({ code: "user_already_exists" });
  });

  it("signUp lança email_not_sent quando o Supabase não pode enviar para o e-mail", async () => {
    service.postSignUp.mockResolvedValue(
      Response.json({ error_code: "email_address_not_authorized" }, { status: 400 }),
    );

    await expect(authFacade.signUp(newUser)).rejects.toMatchObject({ code: "email_not_sent" });
  });

  it("activateAccount devolve a sessão quando o código está certo", async () => {
    service.postVerifyCode.mockResolvedValue(Response.json(token));

    await expect(authFacade.activateAccount("ana@email.com", code)).resolves.toMatchObject(session);
    expect(service.postVerifyCode).toHaveBeenCalledWith({
      email: "ana@email.com",
      token: "482913",
    });
  });

  it.each([
    [403, "invalid_code"],
    [429, "too_many_requests"],
    [500, "http_error"],
  ])("activateAccount com status %i lança %s", async (status, expected) => {
    service.postVerifyCode.mockResolvedValue(new Response(null, { status }));

    await expect(authFacade.activateAccount("ana@email.com", code)).rejects.toMatchObject({ code: expected });
  });

  it("resendCode termina sem erro quando o e-mail é enviado", async () => {
    service.postResendCode.mockResolvedValue(Response.json({}));

    await expect(authFacade.resendCode("ana@email.com")).resolves.toBeUndefined();
  });

  it("resendCode com 429 lança too_many_requests", async () => {
    service.postResendCode.mockResolvedValue(new Response(null, { status: 429 }));

    await expect(authFacade.resendCode("ana@email.com")).rejects.toMatchObject({
      code: "too_many_requests",
    });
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
