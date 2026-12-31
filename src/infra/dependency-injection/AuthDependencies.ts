import { ActivateAccountUseCase } from "@/application/use-case/auth/activate-account/ActivateAccountUseCase";
import { RefreshTokenUseCase } from "@/application/use-case/auth/refresh-token/RefreshTokenUseCase";
import { ResendCodeUseCase } from "@/application/use-case/auth/resend-code/ResendCodeUseCase";
import { SignInUseCase } from "@/application/use-case/auth/sign-in/SignInUseCase";
import { SignOutUseCase } from "@/application/use-case/auth/sign-out/SignOutUseCase";
import { SignUpUseCase } from "@/application/use-case/auth/sign-up/SignUpUseCase";
import { authFacade } from "@/infra/auth/AuthFacade";
import { activationCookie } from "@/infra/cookie/ActivationCookie";
import { sessionCookie } from "@/infra/cookie/SessionCookie";

// Único lugar que liga os use cases às peças de fora.
export const signInUseCase = new SignInUseCase(authFacade, sessionCookie, activationCookie);
export const signUpUseCase = new SignUpUseCase(authFacade, sessionCookie, activationCookie);
export const activateAccountUseCase = new ActivateAccountUseCase(authFacade, sessionCookie, activationCookie);
export const resendCodeUseCase = new ResendCodeUseCase(authFacade, activationCookie);
export const signOutUseCase = new SignOutUseCase(authFacade, sessionCookie);
export const refreshTokenUseCase = new RefreshTokenUseCase(authFacade);
