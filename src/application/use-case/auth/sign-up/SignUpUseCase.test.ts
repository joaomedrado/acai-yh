// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { IActivationStorage } from "@/application/use-case/auth/interface/IActivationStorage";
import type { IAuthFacade } from "@/application/use-case/auth/interface/IAuthFacade";
import type { ISessionStorage } from "@/application/use-case/auth/interface/ISessionStorage";
import { SignUpEntity } from "@/domain/auth/SignUpEntity";
import { SessionEntity } from "@/domain/auth/SessionEntity";
import { SignUpUseCase } from "./SignUpUseCase";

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

const signUpUseCase = new SignUpUseCase(authFacade, sessionStorage, activationStorage);

const session = new SessionEntity("access", "refresh", 1_800_003_600, "user-1");
const newUser = SignUpEntity.validar({
  fullName: "Ana Souza",
  email: "ana@email.com",
  password: "123456",
  confirmPassword: "123456",
});

beforeEach(() => {
  vi.resetAllMocks();
});

describe("signUpUseCase", () => {
  it("com sessão, grava e não espera ativação", async () => {
    authFacade.signUp.mockResolvedValue(session);

    await expect(signUpUseCase.signUp(newUser)).resolves.toBe(false);
    expect(sessionStorage.criar).toHaveBeenCalledWith(session);
    expect(activationStorage.create).not.toHaveBeenCalled();
  });

  it("sem sessão, guarda o e-mail para a ativação", async () => {
    authFacade.signUp.mockResolvedValue(null);

    await expect(signUpUseCase.signUp(newUser)).resolves.toBe(true);
    expect(activationStorage.create).toHaveBeenCalledWith(
      expect.objectContaining({ email: "ana@email.com", sentAt: expect.any(Number) }),
    );
    expect(sessionStorage.criar).not.toHaveBeenCalled();
  });
});
