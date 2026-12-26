import type { IToast } from "@/interface/components/toast/client/IToast";

export interface IToastCardProps {
  toast: IToast;
  // Quantos toasts esperam a vez (só aparece no mobile).
  waiting: number;
  onClose: (id: number) => void;
  onRemove: (id: number) => void;
}
