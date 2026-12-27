import { cookies } from "next/headers";
import type { IToken } from "@/interface/auth/server/IToken";

// Dono do cookie de sessão: nome, opções e formato do valor ficam aqui.
// O next/headers já impede o import em componente client (o build quebra).
export class Session {
  readonly nome = "acai_session";

  // O Supabase (plano free) não encerra a sessão por inatividade, então o maxAge
  // define por quanto tempo o usuário fica logado sem digitar a senha.
  readonly opcoes = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  } as const;

  // Grava só o necessário: a resposta do Supabase traz o objeto `user` inteiro (e-mail, metadados),
  // que não precisa ir para o cookie.
  serializar = (token: IToken): string =>
    JSON.stringify({
      access_token: token.access_token,
      refresh_token: token.refresh_token,
      expires_at: token.expires_at,
      user: { id: token.user.id },
    });

  // Valor do cookie -> IToken. Qualquer coisa fora do formato vira null (tratada como "sem sessão").
  interpretar = (valor: string | undefined): IToken | null => {
    if (!valor) return null;

    try {
      const dados: Partial<IToken> | null = JSON.parse(valor);

      if (
        typeof dados?.access_token === "string" &&
        typeof dados.refresh_token === "string" &&
        typeof dados.expires_at === "number" &&
        typeof dados.user?.id === "string"
      ) {
        return dados as IToken;
      }
    } catch {
      // JSON inválido: cai no return abaixo.
    }

    return null;
  };

  // Só pode ser chamado em Server Action ou Route Handler (o Next não deixa gravar cookie ao renderizar).
  criar = async (token: IToken): Promise<void> => {
    const store = await cookies();
    store.set(this.nome, this.serializar(token), this.opcoes);
  };

  ler = async (): Promise<IToken | null> => {
    const store = await cookies();
    return this.interpretar(store.get(this.nome)?.value);
  };

  // Mesma restrição do criar: Server Action ou Route Handler.
  apagar = async (): Promise<void> => {
    const store = await cookies();
    store.delete(this.nome);
  };
}

export const session = new Session();
