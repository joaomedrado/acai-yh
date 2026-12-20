// Gera `environment/environment.ts` (ignorado pelo git) a partir da variável BFF_URL.
// Roda sozinho antes de dev, build, lint e typecheck (hooks "pre*" do package.json).
//   local        -> BFF_URL vem do `.env.local` (carregado pelo `node --env-file-if-exists`)
//   DEV/HOM/PROD -> BFF_URL vem do secret do Environment do GitHub / projeto na Vercel
import { mkdirSync, writeFileSync } from 'node:fs'

const raw = process.env.BFF_URL?.trim()
if (!raw) {
  console.error('Variável BFF_URL ausente. Local: crie o .env.local. CI/deploy: configure o secret.')
  process.exit(1)
}

let url
try {
  url = new URL(raw)
} catch {
  console.error('BFF_URL inválida: precisa ser uma URL completa (https://...).')
  process.exit(1)
}

const bffUrl = url.toString().replace(/\/+$/, '')

mkdirSync('environment', { recursive: true })
writeFileSync(
  'environment/environment.ts',
  `// ARQUIVO GERADO por scripts/gerar-environment.mjs. Não edite nem versione.
import type { Environment } from './environment.model'

export const environment: Environment = {
  bffUrl: ${JSON.stringify(bffUrl)},
}
`,
)
console.log('environment/environment.ts gerado.') // não imprime o valor
