import type { IAction } from "@/application/interface/IAction";
import type { SignUpForm } from "@/domain/auth/schema/SignUpSchema";

export interface ISignUpProps {
  signUpAction: (dados: SignUpForm) => Promise<IAction>;
}
