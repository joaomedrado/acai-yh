import { cookies } from "next/headers";
import type { IPendingActivation } from "@/interface/auth/server/IPendingActivation";

// Intervalo mínimo entre envios. Use o mesmo valor de "Minimum interval per user" no Supabase.
const RESEND_INTERVAL_SECONDS = 60;

const nowInSeconds = () => Math.floor(Date.now() / 1000);

// Guarda o e-mail que espera ativação. O e-mail não vai para a URL nem para o JavaScript do navegador.
export class PendingActivation {
  readonly name = "acai_activation";

  readonly options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/auth",
    maxAge: 60 * 60,
  } as const;

  // Só pode ser chamado em Server Action ou Route Handler.
  create = async (email: string): Promise<void> => {
    const store = await cookies();
    store.set(
      this.name,
      JSON.stringify({ email, sent_at: nowInSeconds() }),
      this.options,
    );
  };

  read = async (): Promise<IPendingActivation | null> => {
    const store = await cookies();
    const value = store.get(this.name)?.value;
    if (!value) return null;

    try {
      const data: { email?: unknown; sent_at?: unknown } | null = JSON.parse(value);
      if (typeof data?.email !== "string" || typeof data.sent_at !== "number") return null;

      const elapsed = nowInSeconds() - data.sent_at;
      return {
        email: data.email,
        secondsToResend: Math.min(
          RESEND_INTERVAL_SECONDS,
          Math.max(0, RESEND_INTERVAL_SECONDS - elapsed),
        ),
      };
    } catch {
      return null;
    }
  };

  // Mesma restrição do create. O path precisa ser o mesmo, senão o navegador não apaga.
  clear = async (): Promise<void> => {
    const store = await cookies();
    store.delete({ name: this.name, path: this.options.path });
  };
}

export const pendingActivation = new PendingActivation();
