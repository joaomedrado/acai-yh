import { NextResponse, type NextRequest } from "next/server";
import { AppError } from "@/domain/error/AppError";
import { refreshTokenUseCase } from "@/infra/di/AuthDependencies";
import { sessionCookie } from "@/infra/cookie/SessionCookie";

const LOGIN_PATH = "/sign-in";

// Prefixos de rota que exigem sessão. Vazio por enquanto: as rotas ainda não foram definidas.
// Exemplo quando existirem: ["/pedidos", "/conta"].
const PROTECTED_PREFIXES: string[] = [];

const isProtected = (pathname: string): boolean =>
  PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

const redirectToLogin = (request: NextRequest): NextResponse =>
  NextResponse.redirect(new URL(LOGIN_PATH, request.url));

// Roda antes de cada requisição que casa com o matcher: renova o token perto de expirar
// (o cookie só pode ser gravado aqui, em Server Action ou Route Handler; nunca ao renderizar).
export const proxy = async (request: NextRequest): Promise<NextResponse> => {
  const session = sessionCookie.interpretar(request.cookies.get(sessionCookie.nome)?.value);
  const protectedRoute = isProtected(request.nextUrl.pathname);

  if (!session) {
    return protectedRoute ? redirectToLogin(request) : NextResponse.next();
  }

  if (!session.precisaRenovar()) {
    return NextResponse.next();
  }

  try {
    const renewed = await refreshTokenUseCase.refreshToken(session);
    const value = sessionCookie.serializar(renewed);

    // 1) Na requisição em andamento: a página que vai renderizar já enxerga o token novo.
    request.cookies.set(sessionCookie.nome, value);
    const response = NextResponse.next({ request: { headers: request.headers } });

    // 2) Na resposta: o navegador guarda o token novo para as próximas.
    response.cookies.set(sessionCookie.nome, value, sessionCookie.opcoes);

    return response;
  } catch (error) {
    // Refresh token inválido ou revogado: a sessão acabou de verdade.
    if (error instanceof AppError && error.code === "session_expired") {
      const response = protectedRoute ? redirectToLogin(request) : NextResponse.next();
      response.cookies.delete(sessionCookie.nome);

      return response;
    }

    // Falha passageira (rede, 429, 5xx): mantém o cookie e deixa passar; a próxima requisição tenta de novo.
    return NextResponse.next();
  }
};
