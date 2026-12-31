import { activateSchema } from "@/domain/auth/schema/ActivateSchema";
import { AppError } from "@/domain/error/AppError";

// Intervalo mínimo entre envios. Use o mesmo valor de "Minimum interval per user" no Supabase.
const RESEND_INTERVAL_SECONDS = 60;

const nowInSeconds = () => Math.floor(Date.now() / 1000);

// O e-mail que espera o código de ativação.
export class ActivationEntity {
  private readonly _email: string;
  /** Hora do último envio, em segundos (Unix). */
  private _sentAt: number;

  constructor(email: string, sentAt: number) {
    this._email = email;
    this._sentAt = sentAt;
  }

  get email(): string { return this._email; }
  get sentAt(): number { return this._sentAt; }

  // Muda a cada reenvio do código.
  set sentAt(sentAt: number) {
    if (!Number.isInteger(sentAt) || sentAt <= 0) {
      throw new AppError("validation_error", "A hora do envio é inválida.");
    }
    this._sentAt = sentAt;
  }

  static criar = (email: string): ActivationEntity => new ActivationEntity(email, nowInSeconds());

  // Sem ativação guardada, a pessoa precisa entrar de novo para receber outro código.
  static exigir = (pending: ActivationEntity | null): ActivationEntity => {
    if (pending) return pending;

    throw new AppError(
      "activation_expired",
      "Entre com seu e-mail e senha para receber outro código.",
    );
  };

  validarCodigo = (code: string): string => {
    const parsed = activateSchema.safeParse({ code });
    if (!parsed.success) throw new AppError("validation_error", parsed.error.issues[0].message);

    return parsed.data.code;
  };

  secondsToResend = (): number => {
    const elapsed = nowInSeconds() - this._sentAt;

    return Math.min(RESEND_INTERVAL_SECONDS, Math.max(0, RESEND_INTERVAL_SECONDS - elapsed));
  };
}
