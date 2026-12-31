import type { IAction } from "@/application/interface/IAction";

export interface IActivateProps {
  email: string;
  secondsToResend: number;
  activateAccountAction: (code: string) => Promise<IAction>;
  resendCodeAction: () => Promise<IAction>;
}
