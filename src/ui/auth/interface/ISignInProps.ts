import type { IAction } from "@/application/interface/IAction";
import type { SignInForm } from "@/domain/auth/schema/SignInSchema";

export interface ISignInProps {
  signInAction: (dados: SignInForm) => Promise<IAction>;
}
