import { signUpSchema, type SignUpForm } from "@/domain/auth/schema/SignUpSchema";
import { AppError } from "@/domain/error/AppError";

export class SignUpEntity {
  private readonly _fullName: string;
  private readonly _email: string;
  private readonly _password: string;

  private constructor(fullName: string, email: string, password: string) {
    this._fullName = fullName;
    this._email = email;
    this._password = password;
  }

  get fullName(): string { return this._fullName; }
  get email(): string { return this._email; }
  get password(): string { return this._password; }

  static validar = (dados: SignUpForm): SignUpEntity => {
    const parsed = signUpSchema.safeParse(dados);
    if (!parsed.success) throw new AppError("validation_error", parsed.error.issues[0].message);

    return new SignUpEntity(parsed.data.fullName, parsed.data.email, parsed.data.password);
  };
}
