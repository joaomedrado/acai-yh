type ToastType = "success" | "error" | "warning" | "information";

export interface IToastOptions {
  type: ToastType;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
}
