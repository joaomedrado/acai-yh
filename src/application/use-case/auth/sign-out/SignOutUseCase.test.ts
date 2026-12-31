// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { IAuthFacade } from "@/application/use-case/auth/interface/IAuthFacade";
import type { ISessionStorage } from "@/application/use-case/auth/interface/ISessionStorage";
import { SessionEntity } from "@/domain/auth/SessionEntity";
import { AppError } from "@/domain/error/AppError";
import { SignOutUseCase } from "./SignOutUseCase";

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

const signOutUseCase = new SignOutUseCase(authFacade, sessionStorage);

const session = new SessionEntity("access", "refresh", 1_800_003_600, "user-1");

beforeEach(() => {
  vi.resetAllMocks();
});

describe("signOutUseCase", () => {
  it.each([
    ["revoga no Supabase e apaga a sessão local", undefined],
    ["apaga a sessão local mesmo se a revogação falhar", new AppError("network_error", "Sem rede.")],
  ])("%s", async (_nome, error) => {
    sessionStorage.ler.mockResolvedValue(session);
    if (error) authFacade.signOut.mockRejectedValue(error);

    await signOutUseCase.signOut();

    expect(authFacade.signOut).toHaveBeenCalledWith("access");
    expect(sessionStorage.apagar).toHaveBeenCalled();
  });

  it("sem sessão, só limpa", async () => {
    sessionStorage.ler.mockResolvedValue(null);

    await signOutUseCase.signOut();

    expect(authFacade.signOut).not.toHaveBeenCalled();
    expect(sessionStorage.apagar).toHaveBeenCalled();
  });
});
