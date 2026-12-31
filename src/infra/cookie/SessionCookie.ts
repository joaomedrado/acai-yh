import { cookies } from "next/headers";
import type { ISessionStorage } from "@/application/use-case/auth/interface/ISessionStorage";
import { SessionEntity } from "@/domain/auth/SessionEntity";
import type { IToken } from "@/infra/api/auth/interface/IToken";

// Dono do cookie de sessão: nome, opções e formato do valor ficam aqui.
// O next/headers já impede o import em componente client (o build quebra).
export class SessionCookie implements ISessionStorage {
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

  // O formato gravado não pode mudar: quem já está logado tem um cookie assim.
  serializar = (session: SessionEntity): string => {
    const dados: IToken = {
      access_token: session.accessToken,
      refresh_token: session.refreshToken,
      expires_at: session.expiresAt,
      user: { id: session.userId },
    };

    return JSON.stringify(dados);
  };

  // Valor do cookie -> SessionEntity. Qualquer coisa fora do formato vira null (tratada como "sem sessão").
  interpretar = (valor: string | undefined): SessionEntity | null => {
    if (!valor) return null;

    try {
      const dados: Partial<IToken> | null = JSON.parse(valor);

      if (
        typeof dados?.access_token === "string" &&
        typeof dados.refresh_token === "string" &&
        typeof dados.expires_at === "number" &&
        typeof dados.user?.id === "string"
      ) {
        return new SessionEntity(
          dados.access_token,
          dados.refresh_token,
          dados.expires_at,
          dados.user.id,
        );
      }
    } catch {
      // JSON inválido: cai no return abaixo.
    }

    return null;
  };

  // Só pode ser chamado em Server Action ou Route Handler (o Next não deixa gravar cookie ao renderizar).
  criar = async (session: SessionEntity): Promise<void> => {
    const store = await cookies();
    store.set(this.nome, this.serializar(session), this.opcoes);
  };

  ler = async (): Promise<SessionEntity | null> => {
    const store = await cookies();
    return this.interpretar(store.get(this.nome)?.value);
  };

  // Mesma restrição do criar: Server Action ou Route Handler.
  apagar = async (): Promise<void> => {
    const store = await cookies();
    store.delete(this.nome);
  };
}

export const sessionCookie = new SessionCookie();
