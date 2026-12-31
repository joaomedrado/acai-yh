import { afterEach, describe, expect, it, vi } from "vitest";
import { AppError } from "@/domain/error/AppError";
import {
  activateAccountUseCase,
  resendCodeUseCase,
  signInUseCase,
  signOutUseCase,
  signUpUseCase,
} from "@/infra/di/AuthDependencies";
import {
  activateAccountAction,
  resendCodeAction,
  signInAction,
  signOutAction,
  signUpAction,
} from "./AuthActions";

vi.mock("@/infra/di/AuthDependencies", () => ({
  activateAccountUseCase: { activateAccount: vi.fn() },
  resendCodeUseCase: { resendCode: vi.fn() },
  signInUseCase: { signIn: vi.fn() },
  signOutUseCase: { signOut: vi.fn() },
  signUpUseCase: { signUp: vi.fn() },
}));

const credentials = { email: "ana@email.com", password: "123456" };
const newUser = { ...credentials, fullName: "Ana Souza", confirmPassword: "123456" };

afterEach(() => {
  vi.resetAllMocks();
});

describe("signInAction", () => {
  it("entrega as credenciais validadas ao use case", async () => {
    const result = await signInAction({ email: " ana@email.com ", password: "123456" });

    expect(result).toEqual({ ok: true });
    expect(signInUseCase.signIn).toHaveBeenCalledWith(expect.objectContaining(credentials));
  });

  it("devolve o código e a mensagem do AppError", async () => {
    vi.mocked(signInUseCase.signIn).mockRejectedValue(
      new AppError("invalid_credentials", "E-mail ou senha incorretos."),
    );

    await expect(signInAction(credentials)).resolves.toEqual({
      ok: false,
      code: "invalid_credentials",
      message: "E-mail ou senha incorretos.",
    });
  });

  it.each([
    ["campos vazios", { email: "  ", password: "" }],
    ["tipos inesperados vindos do navegador", { email: 123, password: {} } as never],
    ["dados ausentes", undefined as never],
  ])("rejeita %s sem chamar o use case", async (_nome, dados) => {
    await expect(signInAction(dados)).resolves.toMatchObject({ ok: false, code: "validation_error" });
    expect(signInUseCase.signIn).not.toHaveBeenCalled();
  });

  it("erro que não é AppError vira unexpected_error, sem vazar a mensagem original", async () => {
    vi.mocked(signInUseCase.signIn).mockRejectedValue(new Error("detalhe interno"));

    const result = await signInAction(credentials);

    expect(result.code).toBe("unexpected_error");
    expect(result.message).not.toContain("detalhe interno");
  });
});

describe("signUpAction", () => {
  it.each([
    ["já com sessão", false, { ok: true }],
    ["esperando o código", true, { ok: true, code: "activation_required" }],
  ])("cria a conta %s", async (_nome, esperaAtivacao, expected) => {
    vi.mocked(signUpUseCase.signUp).mockResolvedValue(esperaAtivacao);

    await expect(signUpAction(newUser)).resolves.toEqual(expected);
  });

  it("rejeita dados inválidos sem chamar o use case", async () => {
    const result = await signUpAction({ ...newUser, email: "ana-sem-arroba" });

    expect(result.code).toBe("validation_error");
    expect(signUpUseCase.signUp).not.toHaveBeenCalled();
  });

  it("repassa o erro de e-mail já cadastrado", async () => {
    vi.mocked(signUpUseCase.signUp).mockRejectedValue(
      new AppError("user_already_exists", "Este e-mail já está cadastrado."),
    );

    await expect(signUpAction(newUser)).resolves.toEqual({
      ok: false,
      code: "user_already_exists",
      message: "Este e-mail já está cadastrado.",
    });
  });
});

describe("activateAccountAction, resendCodeAction e signOutAction", () => {
  it("ativa com o código recebido", async () => {
    await expect(activateAccountAction("482913")).resolves.toEqual({ ok: true });
    expect(activateAccountUseCase.activateAccount).toHaveBeenCalledWith("482913");
  });

  it("ativação vencida chega à tela como activation_expired", async () => {
    vi.mocked(resendCodeUseCase.resendCode).mockRejectedValue(
      new AppError("activation_expired", "Entre de novo."),
    );

    await expect(resendCodeAction()).resolves.toMatchObject({ code: "activation_expired" });
  });

  it("reenviar e sair devolvem ok", async () => {
    await expect(resendCodeAction()).resolves.toEqual({ ok: true });
    await expect(signOutAction()).resolves.toEqual({ ok: true });
    expect(signOutUseCase.signOut).toHaveBeenCalled();
  });
});
