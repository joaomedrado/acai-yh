import type { IToastOptions } from "@/ui/components/toast/interface/IToastOptions";

export interface IToast extends IToastOptions {
  id: number;
  state: "open" | "closing";
  // Muda quando a mesma mensagem chega de novo, para reiniciar o tempo.
  repeat: number;
}
