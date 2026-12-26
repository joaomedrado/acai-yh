import { NextResponse, type NextRequest } from "next/server";
import { authFacade } from "@/facade/auth/auth.facade";
import type { IToken } from "@/interface/auth/server/IToken";
import { ApiError } from "@/lib/api-error";
import { session } from "@/lib/session";

const LOGIN_PATH = "/sign-in";

// Renova o token quando faltar menos que isto para expirar (JWT de 1h => renova a partir dos 50min).
const RENEW_MARGIN_SECONDS = 10 * 60;

// Prefixos de rota que exigem sessão. Vazio por enquanto: as rotas ainda não foram definidas.
// Exemplo quando existirem: ["/pedidos", "/conta"].
const PROTECTED_PREFIXES: string[] = [];

const isProtected = (pathname: string): boolean =>
  PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

// `expires_at` está em segundos (Unix), como o Supabase devolve.
const shouldRenew = (token: IToken): boolean =>
  token.expires_at - Math.floor(Date.now() / 1000) < RENEW_MARGIN_SECONDS;

const redirectToLogin = (request: NextRequest): NextResponse =>
  NextResponse.redirect(new URL(LOGIN_PATH, request.url));

// Roda antes de cada requisição que casa com o matcher: renova o token perto de expirar
// (o cookie só pode ser gravado aqui, em Server Action ou Route Handler; nunca ao renderizar).
export const proxy = async (request: NextRequest): Promise<NextResponse> => {
  const token = session.interpretar(request.cookies.get(session.nome)?.value);
  const protectedRoute = isProtected(request.nextUrl.pathname);

  if (!token) {
    return protectedRoute ? redirectToLogin(request) : NextResponse.next();
  }

  if (!shouldRenew(token)) {
    return NextResponse.next();
  }

  try {
    const renewed = await authFacade.refreshToken(token.refresh_token);
    const value = session.serializar(renewed);

    // 1) Na requisição em andamento: a página que vai renderizar já enxerga o token novo.
    request.cookies.set(session.nome, value);
    const response = NextResponse.next({ request: { headers: request.headers } });

    // 2) Na resposta: o navegador guarda o token novo para as próximas.
    response.cookies.set(session.nome, value, session.opcoes);

    return response;
  } catch (error) {
    // Refresh token inválido ou revogado: a sessão acabou de verdade.
    if (error instanceof ApiError && error.code === "session_expired") {
      const response = protectedRoute ? redirectToLogin(request) : NextResponse.next();
      response.cookies.delete(session.nome);

      return response;
    }

    // Falha passageira (rede, 429, 5xx): mantém o cookie e deixa passar; a próxima requisição tenta de novo.
    return NextResponse.next();
  }
};

export const config = {
  // Fora _next/static, _next/image e arquivos de imagem: não há sessão para renovar neles.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
