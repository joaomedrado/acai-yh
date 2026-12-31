import type { IToken } from "@/infra/api/auth/interface/IToken";

// Com a confirmação desligada, o Supabase devolve a sessão. Com ela ligada, devolve só o usuário.
export interface ISignUpData extends Partial<IToken> {
  identities?: unknown[];
}
