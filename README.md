# Açaí YH

Projeto de estudo: sistema de pedidos de uma açaíteria. O front end é feito em
**Next.js** (React + TypeScript) e o back end roda inteiro no **Supabase**.
Todo acesso exige login; o navegador nunca fala direto com o back end, só com o Next.js.

## Ambientes

| Ambiente | Branch | Link | Back end |
|---|---|---|---|
| **DEV** | `develop` | https://dev-acai-yh.vercel.app | homologação |
| **HOM** | `release` | https://hom-acai-yh.vercel.app | homologação |
| **PROD** | `main` | https://acai-yh.vercel.app | produção |

### Como acessar cada link pela Vercel

Os três links têm a proteção da Vercel ativa, então só quem está logado na conta do projeto abre:

1. Entre em [vercel.com](https://vercel.com) com a conta dona do projeto `acai-yh`.
2. Abra o link do ambiente desejado (tabela acima) no mesmo navegador. Se a Vercel pedir, confirme o login.
3. Alternativa: no painel da Vercel, projeto `acai-yh` > **Deployments** > clique no deploy e use **Visit**.

DEV e HOM aparecem como *Preview*; PROD aparece como *Production*.

## Como inicializar

Requisitos: Node.js 22+ e npm.

```bash
git clone https://github.com/joaomedrado/acai-yh.git
cd acai-yh
npm install
```

Os arquivos de ambiente têm a URL real do back end e **não são versionados**. Crie, na pasta
`environment/`, os três arquivos abaixo (peça os valores ao responsável pelo projeto):

```ts
// environment/environment.dev.ts, environment.hom.ts e environment.prod.ts
import type { Environment } from './environment.model'

export const environment: Environment = {
  urlBase: 'URL-COMPLETA-DO-BFF',
}
```

O `environment/environment.ts` é gerado sozinho antes de cada comando (como o `fileReplacements` do
Angular): `npm run dev` usa **hom**; `build`, `lint` e `typecheck` usam **prod**, ou o ambiente
indicado em `APP_ENV`. No CI/deploy o arquivo do ambiente é criado a partir do secret `BFF_URL`.

```bash
npm run dev        # http://localhost:3000
npm run lint       # ESLint
npm run typecheck  # TypeScript
npm run build      # build de produção
```

## Fluxo de entrega

1. `feature/*` -> `develop`: o PR abre sozinho ao dar push. Após o merge, deploy em DEV.
2. `develop` -> `release`: o PR abre sozinho ao fim do deploy de DEV. Após o merge, deploy em HOM.
3. `release` -> `main`: o PR abre sozinho ao fim do deploy de HOM. Após o merge e a aprovação, deploy em PROD.

Cada deploy gera uma versão em [Releases](../../releases): `dev-v*`, `hom-v*` e `v*` (produção).

