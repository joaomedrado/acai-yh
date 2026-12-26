import { afterEach, describe, expect, it, vi } from "vitest";
import { authFacade } from "@/facade/auth/auth.facade";
import type { IToken } from "@/interface/auth/server/IToken";
import { ApiError } from "@/lib/api-error";
import { session } from "@/lib/session";
import { signUpAction, signInAction, signOutAction } from "./auth.actions";

vi.mock("@/facade/auth/auth.facade", () => ({
  authFacade: { signIn: vi.fn(), signUp: vi.fn(), signOut: vi.fn() },
}));

// Evita carregar next/headers (só existe dentro de uma requisição do Next).
vi.mock("@/lib/session", () => ({
  session: { criar: vi.fn(), ler: vi.fn(), apagar: vi.fn() },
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
});

describe("signUpAction", () => {
  it("cria a conta e grava a sessão", async () => {
    vi.mocked(authFacade.signUp).mockResolvedValue(token);

    const result = await signUpAction(validNewUser);

    expect(result).toEqual({ ok: true });
    expect(authFacade.signUp).toHaveBeenCalledWith(validNewUser);
    expect(session.criar).toHaveBeenCalledWith(token);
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
