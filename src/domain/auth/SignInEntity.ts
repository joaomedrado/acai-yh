import { signInSchema, type SignInForm } from "@/domain/auth/schema/SignInSchema";
import { AppError } from "@/domain/error/AppError";

export class SignInEntity {
  private readonly _email: string;
  private readonly _password: string;

  private constructor(email: string, password: string) {
    this._email = email;
    this._password = password;
  }

  get email(): string { return this._email; }
  get password(): string { return this._password; }

  static validar = (dados: SignInForm): SignInEntity => {
    const parsed = signInSchema.safeParse(dados);
    if (!parsed.success) throw new AppError("validation_error", parsed.error.issues[0].message);

    return new SignInEntity(parsed.data.email, parsed.data.password);
  };
}
