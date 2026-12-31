// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { IAuthFacade } from "@/application/use-case/auth/interface/IAuthFacade";
import { SessionEntity } from "@/domain/auth/SessionEntity";
import { RefreshTokenUseCase } from "./RefreshTokenUseCase";

// Peças falsas que cumprem os contratos: o teste roda sem Next, cookie ou Supabase.
const authFacade = {
  signIn: vi.fn<IAuthFacade["signIn"]>(),
  signUp: vi.fn<IAuthFacade["signUp"]>(),
  activateAccount: vi.fn<IAuthFacade["activateAccount"]>(),
  resendCode: vi.fn<IAuthFacade["resendCode"]>(),
  signOut: vi.fn<IAuthFacade["signOut"]>(),
  refreshToken: vi.fn<IAuthFacade["refreshToken"]>(),
};

const refreshTokenUseCase = new RefreshTokenUseCase(authFacade);

const session = new SessionEntity("access", "refresh", 1_800_003_600, "user-1");

beforeEach(() => {
  vi.resetAllMocks();
});

describe("refreshTokenUseCase", () => {
  it("renova com o refresh token da sessão", async () => {
    const renewed = new SessionEntity("access-2", "refresh-2", 1_800_007_200, "user-1");
    authFacade.refreshToken.mockResolvedValue(renewed);

    await expect(refreshTokenUseCase.refreshToken(session)).resolves.toBe(renewed);
    expect(authFacade.refreshToken).toHaveBeenCalledWith("refresh");
  });
});
