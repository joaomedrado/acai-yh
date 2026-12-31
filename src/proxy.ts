export { proxy } from "@/infra/proxy/Proxy";

export const config = {
  // Fora _next/static, _next/image e arquivos de imagem: não há sessão para renovar neles.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
