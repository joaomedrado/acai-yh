import type { SignInEntity } from "@/domain/auth/SignInEntity";
import type { SignUpEntity } from "@/domain/auth/SignUpEntity";
import type { SessionEntity } from "@/domain/auth/SessionEntity";

export interface IAuthFacade {
  signIn: (credentials: SignInEntity) => Promise<SessionEntity>;
  signUp: (newUser: SignUpEntity) => Promise<SessionEntity | null>;
  activateAccount: (email: string, code: string) => Promise<SessionEntity>;
  resendCode: (email: string) => Promise<void>;
  signOut: (accessToken: string) => Promise<void>;
  refreshToken: (token: string) => Promise<SessionEntity>;
}
