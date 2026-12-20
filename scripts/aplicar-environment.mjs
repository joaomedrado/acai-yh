// Equivalente ao "fileReplacements" do Angular:
// copia environment/environment.<ambiente>.ts para environment/environment.ts.
//
// Ambiente escolhido: argumento (dev|hom|prod) > variável APP_ENV > prod (padrão).
// Os arquivos environment*.ts NÃO são versionados (têm a URL real, o repo é público).
//   - Local: crie os arquivos à mão em environment/ (dev, hom e prod).
//   - CI/deploy: se o arquivo do ambiente não existir, ele é criado a partir do
//     secret BFF_URL do Environment do GitHub.
// Este script nunca imprime a URL.
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'

const VALIDOS = ['dev', 'hom', 'prod']
const ambiente = process.argv[2] ?? process.env.APP_ENV?.trim() ?? 'prod'

if (!VALIDOS.includes(ambiente)) {
  console.error(`Ambiente inválido: use ${VALIDOS.join(', ')}.`)
  process.exit(1)
}

const arquivo = `environment/environment.${ambiente}.ts`

if (!existsSync(arquivo)) {
  const raw = process.env.BFF_URL?.trim()
  if (!raw) {
    console.error(`Falta ${arquivo}. Crie o arquivo (local) ou defina o secret BFF_URL (CI/deploy).`)
    process.exit(1)
  }
  let url
  try {
    url = new URL(raw)
  } catch {
    console.error('BFF_URL inválida: precisa ser uma URL completa (https://...).')
    process.exit(1)
  }
  mkdirSync('environment', { recursive: true })
  writeFileSync(
    arquivo,
    `import type { Environment } from './environment.model'

export const environment: Environment = {
  urlBase: ${JSON.stringify(url.toString().replace(/\/+$/, ''))},
}
`,
  )
}

copyFileSync(arquivo, 'environment/environment.ts')
console.log(`environment.ts = ${ambiente}`)
