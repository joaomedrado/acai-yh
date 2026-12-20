/**
 * Configuração de ambiente (somente servidor).
 *
 * O valor de cada ambiente NÃO fica no código (o repositório é público):
 *   - local (`npm run dev`) -> `.env.local` (ignorado pelo git), apontando para HOM
 *   - DEV / HOM / PROD      -> secret `BFF_URL` de cada Environment do GitHub,
 *                              enviado à Vercel pelo deploy
 *
 * A variável não tem o prefixo `NEXT_PUBLIC_` de propósito: assim o Next.js
 * nunca a inclui no JavaScript do navegador (o browser não conhece o BFF).
 */

function required(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) {
    throw new Error(`Variável de ambiente ausente: ${name}`)
  }
  return value
}

/** URL base do BFF (Edge Function do Supabase), sem barra no final. */
export function getBffUrl(): string {
  const raw = required('BFF_URL')
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    throw new Error('BFF_URL inválida: precisa ser uma URL completa (https://...)')
  }
  return url.toString().replace(/\/+$/, '')
}
