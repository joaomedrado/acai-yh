import type { IToastOptions } from "@/interface/components/toast/client/IToastOptions";

export interface IToastContext {
  showToast: (options: IToastOptions) => void;
  clearToasts: () => void;
}
