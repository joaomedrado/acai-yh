// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { IActivationStorage } from "@/application/use-case/auth/interface/IActivationStorage";
import type { IAuthFacade } from "@/application/use-case/auth/interface/IAuthFacade";
import type { ISessionStorage } from "@/application/use-case/auth/interface/ISessionStorage";
import { SignInEntity } from "@/domain/auth/SignInEntity";
import { SessionEntity } from "@/domain/auth/SessionEntity";
import { AppError } from "@/domain/error/AppError";
import { SignInUseCase } from "./SignInUseCase";

// Peças falsas que cumprem os contratos: o teste roda sem Next, cookie ou Supabase.
const authFacade = {
  signIn: vi.fn<IAuthFacade["signIn"]>(),
  signUp: vi.fn<IAuthFacade["signUp"]>(),
  activateAccount: vi.fn<IAuthFacade["activateAccount"]>(),
  resendCode: vi.fn<IAuthFacade["resendCode"]>(),
  signOut: vi.fn<IAuthFacade["signOut"]>(),
  refreshToken: vi.fn<IAuthFacade["refreshToken"]>(),
};
const sessionStorage = {
  criar: vi.fn<ISessionStorage["criar"]>(),
  ler: vi.fn<ISessionStorage["ler"]>(),
  apagar: vi.fn<ISessionStorage["apagar"]>(),
};
const activationStorage = {
  create: vi.fn<IActivationStorage["create"]>(),
  read: vi.fn<IActivationStorage["read"]>(),
  clear: vi.fn<IActivationStorage["clear"]>(),
};

const signInUseCase = new SignInUseCase(authFacade, sessionStorage, activationStorage);

const session = new SessionEntity("access", "refresh", 1_800_003_600, "user-1");
const credentials = SignInEntity.validar({ email: "ana@email.com", password: "123456" });

beforeEach(() => {
  vi.resetAllMocks();
});

describe("signInUseCase", () => {
  it("grava a sessão quando a facade autentica", async () => {
    authFacade.signIn.mockResolvedValue(session);

    await signInUseCase.signIn(credentials);

    expect(authFacade.signIn).toHaveBeenCalledWith(credentials);
    expect(sessionStorage.criar).toHaveBeenCalledWith(session);
  });

  it("senha errada não grava sessão nem reenvia código", async () => {
    authFacade.signIn.mockRejectedValue(new AppError("invalid_credentials", "Incorretos."));

    await expect(signInUseCase.signIn(credentials)).rejects.toMatchObject({
      code: "invalid_credentials",
    });
    expect(sessionStorage.criar).not.toHaveBeenCalled();
    expect(authFacade.resendCode).not.toHaveBeenCalled();
  });

  it.each([
    ["reenvia o código", undefined],
    ["segue mesmo se o reenvio falhar", new AppError("too_many_requests", "Aguarde.")],
  ])("conta sem ativar: %s e guarda o e-mail, sem gravar sessão", async (_nome, resendError) => {
    authFacade.signIn.mockRejectedValue(new AppError("email_not_confirmed", "Digite o código."));
    if (resendError) authFacade.resendCode.mockRejectedValue(resendError);

    await expect(signInUseCase.signIn(credentials)).rejects.toMatchObject({
      code: "email_not_confirmed",
    });
    expect(authFacade.resendCode).toHaveBeenCalledWith("ana@email.com");
    expect(activationStorage.create).toHaveBeenCalledWith(
      expect.objectContaining({ email: "ana@email.com", sentAt: expect.any(Number) }),
    );
    expect(sessionStorage.criar).not.toHaveBeenCalled();
  });
});
