import { cookies } from "next/headers";
import type { IActivationStorage } from "@/application/use-case/auth/interface/IActivationStorage";
import { ActivationEntity } from "@/domain/auth/ActivationEntity";

// Guarda o e-mail que espera ativação. O e-mail não vai para a URL nem para o JavaScript do navegador.
export class ActivationCookie implements IActivationStorage {
  readonly name = "acai_activation";

  readonly options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/auth",
    maxAge: 60 * 60,
  } as const;

  // Só pode ser chamado em Server Action ou Route Handler.
  create = async (pending: ActivationEntity): Promise<void> => {
    const store = await cookies();
    store.set(
      this.name,
      JSON.stringify({ email: pending.email, sent_at: pending.sentAt }),
      this.options,
    );
  };

  read = async (): Promise<ActivationEntity | null> => {
    const store = await cookies();
    const value = store.get(this.name)?.value;
    if (!value) return null;

    try {
      const data: { email?: unknown; sent_at?: unknown } | null = JSON.parse(value);
      if (typeof data?.email !== "string" || typeof data.sent_at !== "number") return null;

      return new ActivationEntity(data.email, data.sent_at);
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

export const activationCookie = new ActivationCookie();
