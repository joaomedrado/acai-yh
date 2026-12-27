import type { IToastOptions } from "@/interface/components/toast/client/IToastOptions";

export interface IToast extends IToastOptions {
  id: number;
  state: "open" | "closing";
  // Muda quando a mesma mensagem chega de novo, para reiniciar o tempo.
  repeat: number;
}
