import { afterEach, describe, expect, it, vi } from "vitest";
import { authFacade } from "@/facade/auth/auth.facade";
import type { IToken } from "@/interface/auth/server/IToken";
import { ApiError } from "@/lib/api-error";
import { pendingActivation } from "@/lib/pending-activation";
import { session } from "@/lib/session";
import {
  activateAccountAction,
  resendCodeAction,
  signInAction,
  signOutAction,
  signUpAction,
} from "./auth.actions";

vi.mock("@/facade/auth/auth.facade", () => ({
  authFacade: {
    signIn: vi.fn(),
    signUp: vi.fn(),
    signOut: vi.fn(),
    activateAccount: vi.fn(),
    resendCode: vi.fn(),
  },
}));

// Evita carregar next/headers (só existe dentro de uma requisição do Next).
vi.mock("@/lib/session", () => ({
  session: { criar: vi.fn(), ler: vi.fn(), apagar: vi.fn() },
}));
vi.mock("@/lib/pending-activation", () => ({
  pendingActivation: { create: vi.fn(), read: vi.fn(), clear: vi.fn() },
}));

const token: IToken = {
  access_token: "access",
  refresh_token: "refresh",
  expires_at: 1_800_003_600,
  user: { id: "user-1" },
};

const validNewUser = {
  email: "ana@email.com",
  password: "123456",
  data: { full_name: "Ana Souza" },
};

const pending = { email: "ana@email.com", secondsToResend: 0 };

afterEach(() => {
  vi.resetAllMocks();
});

describe("signInAction", () => {
  it("grava a sessão e devolve ok quando a facade autentica", async () => {
    vi.mocked(authFacade.signIn).mockResolvedValue(token);

    const result = await signInAction({ email: " ana@email.com ", password: "123456" });

    expect(result).toEqual({ ok: true });
    expect(authFacade.signIn).toHaveBeenCalledWith({ email: "ana@email.com", password: "123456" });
    expect(session.criar).toHaveBeenCalledWith(token);
  });

  it("devolve o código e a mensagem do ApiError, sem gravar sessão", async () => {
    vi.mocked(authFacade.signIn).mockRejectedValue(
      new ApiError(400, "invalid_credentials", "E-mail ou senha incorretos."),
    );

    const result = await signInAction({ email: "ana@email.com", password: "000000" });

    expect(result).toEqual({
      ok: false,
      code: "invalid_credentials",
      message: "E-mail ou senha incorretos.",
    });
    expect(session.criar).not.toHaveBeenCalled();
  });

  it("rejeita campos vazios sem chamar a facade", async () => {
    const result = await signInAction({ email: "  ", password: "" });

    expect(result.ok).toBe(false);
    expect(result.code).toBe("validation_error");
    expect(authFacade.signIn).not.toHaveBeenCalled();
  });

  it("rejeita tipos inesperados vindos do navegador", async () => {
    const result = await signInAction({ email: 123, password: {} } as never);

    expect(result.code).toBe("validation_error");
    expect(authFacade.signIn).not.toHaveBeenCalled();
  });

  it("erro que não é ApiError vira unexpected_error, sem vazar a mensagem original", async () => {
    vi.mocked(authFacade.signIn).mockRejectedValue(new Error("detalhe interno"));

    const result = await signInAction({ email: "ana@email.com", password: "123456" });

    expect(result.code).toBe("unexpected_error");
    expect(result.message).not.toContain("detalhe interno");
  });

  it.each([
    ["reenvia o código", undefined],
    ["segue mesmo se o reenvio falhar", new ApiError(429, "too_many_requests", "Aguarde.")],
  ])("conta sem ativar: %s e guarda o e-mail, sem gravar sessão", async (_nome, resendError) => {
    vi.mocked(authFacade.signIn).mockRejectedValue(
      new ApiError(400, "email_not_confirmed", "Digite o código."),
    );
    if (resendError) vi.mocked(authFacade.resendCode).mockRejectedValue(resendError);

    const result = await signInAction({ email: "ana@email.com", password: "123456" });

    expect(result.code).toBe("email_not_confirmed");
    expect(authFacade.resendCode).toHaveBeenCalledWith("ana@email.com");
    expect(pendingActivation.create).toHaveBeenCalledWith("ana@email.com");
    expect(session.criar).not.toHaveBeenCalled();
  });
});

describe("signUpAction", () => {
  it("cria a conta e grava a sessão", async () => {
    vi.mocked(authFacade.signUp).mockResolvedValue(token);

    const result = await signUpAction(validNewUser);

    expect(result).toEqual({ ok: true });
    expect(authFacade.signUp).toHaveBeenCalledWith(validNewUser);
    expect(session.criar).toHaveBeenCalledWith(token);
  });

  it("sem token, guarda o e-mail para a ativação e não grava sessão", async () => {
    vi.mocked(authFacade.signUp).mockResolvedValue(null);

    const result = await signUpAction(validNewUser);

    expect(result).toEqual({ ok: true, code: "activation_required" });
    expect(pendingActivation.create).toHaveBeenCalledWith("ana@email.com");
    expect(session.criar).not.toHaveBeenCalled();
  });

  it("só repassa os campos validados (não deixa o navegador injetar role)", async () => {
    vi.mocked(authFacade.signUp).mockResolvedValue(token);

    await signUpAction({
      ...validNewUser,
      data: { full_name: "  Ana Souza  ", role: "admin" },
    } as never);

    expect(authFacade.signUp).toHaveBeenCalledWith({
      email: "ana@email.com",
      password: "123456",
      data: { full_name: "Ana Souza" },
    });
  });

  it.each([
    ["nome vazio", { ...validNewUser, data: { full_name: "   " } }],
    ["nome grande demais", { ...validNewUser, data: { full_name: "a".repeat(121) } }],
    ["e-mail inválido", { ...validNewUser, email: "ana-sem-arroba" }],
    ["senha curta", { ...validNewUser, password: "12345" }],
  ])("rejeita %s sem chamar a facade", async (_nome, newUser) => {
    const result = await signUpAction(newUser);

    expect(result.ok).toBe(false);
    expect(result.code).toBe("validation_error");
    expect(authFacade.signUp).not.toHaveBeenCalled();
  });

  it("repassa o erro de e-mail já cadastrado", async () => {
    vi.mocked(authFacade.signUp).mockRejectedValue(
      new ApiError(422, "user_already_exists", "Este e-mail já está cadastrado."),
    );

    const result = await signUpAction(validNewUser);

    expect(result).toEqual({
      ok: false,
      code: "user_already_exists",
      message: "Este e-mail já está cadastrado.",
    });
    expect(session.criar).not.toHaveBeenCalled();
  });
});

describe("activateAccountAction", () => {
  it("cria a sessão e apaga o cookie da ativação", async () => {
    vi.mocked(pendingActivation.read).mockResolvedValue(pending);
    vi.mocked(authFacade.activateAccount).mockResolvedValue(token);

    const result = await activateAccountAction("482913");

    expect(result).toEqual({ ok: true });
    expect(authFacade.activateAccount).toHaveBeenCalledWith({
      email: "ana@email.com",
      token: "482913",
    });
    expect(session.criar).toHaveBeenCalledWith(token);
    expect(pendingActivation.clear).toHaveBeenCalled();
  });

  it("código errado mantém o cookie para outra tentativa", async () => {
    vi.mocked(pendingActivation.read).mockResolvedValue(pending);
    vi.mocked(authFacade.activateAccount).mockRejectedValue(
      new ApiError(403, "invalid_code", "Confira os números."),
    );

    const result = await activateAccountAction("111111");

    expect(result.code).toBe("invalid_code");
    expect(session.criar).not.toHaveBeenCalled();
    expect(pendingActivation.clear).not.toHaveBeenCalled();
  });

  it("rejeita código incompleto sem chamar a facade", async () => {
    const result = await activateAccountAction("4829");

    expect(result.code).toBe("validation_error");
    expect(authFacade.activateAccount).not.toHaveBeenCalled();
  });

  it("sem cookie, devolve activation_expired", async () => {
    vi.mocked(pendingActivation.read).mockResolvedValue(null);

    const result = await activateAccountAction("482913");

    expect(result.code).toBe("activation_expired");
    expect(authFacade.activateAccount).not.toHaveBeenCalled();
  });
});

describe("resendCodeAction", () => {
  it("reenvia para o e-mail guardado e recomeça a contagem", async () => {
    vi.mocked(pendingActivation.read).mockResolvedValue(pending);

    const result = await resendCodeAction();

    expect(result).toEqual({ ok: true });
    expect(authFacade.resendCode).toHaveBeenCalledWith("ana@email.com");
    expect(pendingActivation.create).toHaveBeenCalledWith("ana@email.com");
  });

  it("sem cookie, devolve activation_expired", async () => {
    vi.mocked(pendingActivation.read).mockResolvedValue(null);

    const result = await resendCodeAction();

    expect(result.code).toBe("activation_expired");
    expect(authFacade.resendCode).not.toHaveBeenCalled();
  });
});

describe("signOutAction", () => {
  it("revoga no Supabase e apaga a sessão local", async () => {
    vi.mocked(session.ler).mockResolvedValue(token);

    const result = await signOutAction();

    expect(result).toEqual({ ok: true });
    expect(authFacade.signOut).toHaveBeenCalledWith("access");
    expect(session.apagar).toHaveBeenCalled();
  });

  it("apaga a sessão local mesmo se a revogação falhar", async () => {
    vi.mocked(session.ler).mockResolvedValue(token);
    vi.mocked(authFacade.signOut).mockRejectedValue(
      new ApiError(0, "network_error", "Não foi possível conectar ao servidor."),
    );

    const result = await signOutAction();

    expect(result).toEqual({ ok: true });
    expect(session.apagar).toHaveBeenCalled();
  });

  it("sem sessão, só limpa o cookie", async () => {
    vi.mocked(session.ler).mockResolvedValue(null);

    const result = await signOutAction();

    expect(result).toEqual({ ok: true });
    expect(authFacade.signOut).not.toHaveBeenCalled();
    expect(session.apagar).toHaveBeenCalled();
  });
});
