// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { IActivationStorage } from "@/application/use-case/auth/interface/IActivationStorage";
import type { IAuthFacade } from "@/application/use-case/auth/interface/IAuthFacade";
import type { ISessionStorage } from "@/application/use-case/auth/interface/ISessionStorage";
import { ActivationEntity } from "@/domain/auth/ActivationEntity";
import { SessionEntity } from "@/domain/auth/SessionEntity";
import { AppError } from "@/domain/error/AppError";
import { ActivateAccountUseCase } from "./ActivateAccountUseCase";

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

const activateAccountUseCase = new ActivateAccountUseCase(authFacade, sessionStorage, activationStorage);

const session = new SessionEntity("access", "refresh", 1_800_003_600, "user-1");
const pending = new ActivationEntity("ana@email.com", 1);
const code = "482913";

beforeEach(() => {
  vi.resetAllMocks();
});

describe("activateAccountUseCase", () => {
  it("cria a sessão e apaga a ativação guardada", async () => {
    activationStorage.read.mockResolvedValue(pending);
    authFacade.activateAccount.mockResolvedValue(session);

    await activateAccountUseCase.activateAccount(code);

    expect(authFacade.activateAccount).toHaveBeenCalledWith("ana@email.com", code);
    expect(sessionStorage.criar).toHaveBeenCalledWith(session);
    expect(activationStorage.clear).toHaveBeenCalled();
  });

  it("código errado mantém a ativação para outra tentativa", async () => {
    activationStorage.read.mockResolvedValue(pending);
    authFacade.activateAccount.mockRejectedValue(new AppError("invalid_code", "Confira."));

    await expect(activateAccountUseCase.activateAccount(code)).rejects.toMatchObject({
      code: "invalid_code",
    });
    expect(sessionStorage.criar).not.toHaveBeenCalled();
    expect(activationStorage.clear).not.toHaveBeenCalled();
  });

  it("código incompleto não chega à facade", async () => {
    activationStorage.read.mockResolvedValue(pending);

    await expect(activateAccountUseCase.activateAccount("4829")).rejects.toMatchObject({
      code: "validation_error",
    });
    expect(authFacade.activateAccount).not.toHaveBeenCalled();
  });

  it("sem ativação guardada, lança activation_expired", async () => {
    activationStorage.read.mockResolvedValue(null);

    await expect(activateAccountUseCase.activateAccount(code)).rejects.toMatchObject({
      code: "activation_expired",
    });
    expect(authFacade.activateAccount).not.toHaveBeenCalled();
  });
});
