import type { IToastOptions } from "@/ui/components/toast/interface/IToastOptions";

export interface IToastContext {
  showToast: (options: IToastOptions) => void;
  clearToasts: () => void;
}
