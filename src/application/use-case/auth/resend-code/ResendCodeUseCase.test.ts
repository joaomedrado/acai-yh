// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { IActivationStorage } from "@/application/use-case/auth/interface/IActivationStorage";
import type { IAuthFacade } from "@/application/use-case/auth/interface/IAuthFacade";
import { ActivationEntity } from "@/domain/auth/ActivationEntity";
import { ResendCodeUseCase } from "./ResendCodeUseCase";

// Peças falsas que cumprem os contratos: o teste roda sem Next, cookie ou Supabase.
const authFacade = {
  signIn: vi.fn<IAuthFacade["signIn"]>(),
  signUp: vi.fn<IAuthFacade["signUp"]>(),
  activateAccount: vi.fn<IAuthFacade["activateAccount"]>(),
  resendCode: vi.fn<IAuthFacade["resendCode"]>(),
  signOut: vi.fn<IAuthFacade["signOut"]>(),
  refreshToken: vi.fn<IAuthFacade["refreshToken"]>(),
};
const activationStorage = {
  create: vi.fn<IActivationStorage["create"]>(),
  read: vi.fn<IActivationStorage["read"]>(),
  clear: vi.fn<IActivationStorage["clear"]>(),
};

const resendCodeUseCase = new ResendCodeUseCase(authFacade, activationStorage);


beforeEach(() => {
  vi.resetAllMocks();
});

describe("resendCodeUseCase", () => {
  it("reenvia para o e-mail guardado e recomeça a contagem", async () => {
    activationStorage.read.mockResolvedValue(new ActivationEntity("ana@email.com", 1));

    await resendCodeUseCase.resendCode();

    expect(authFacade.resendCode).toHaveBeenCalledWith("ana@email.com");
    const [renewed] = activationStorage.create.mock.calls[0];
    expect(renewed.email).toBe("ana@email.com");
    expect(renewed.sentAt).toBeGreaterThan(1);
  });

  it("sem ativação guardada, lança activation_expired", async () => {
    activationStorage.read.mockResolvedValue(null);

    await expect(resendCodeUseCase.resendCode()).rejects.toMatchObject({
      code: "activation_expired",
    });
    expect(authFacade.resendCode).not.toHaveBeenCalled();
  });
});
