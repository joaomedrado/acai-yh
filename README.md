# Açaí YH

Sistema de estudo de uma sorveteria de açaí. Front end em Next.js, back end em Supabase.

## Ambientes

| Ambiente | Branch | URL | Back end (gateway) |
|---|---|---|---|
| **DEV** | `develop` | https://dev-acai-yh.vercel.app | homologação |
| **HOM** | `release` | https://hom-acai-yh.vercel.app | homologação |
| **PROD** | `main` | https://acai-yh.vercel.app | produção |

As URLs pedem login na Vercel (proteção de deploy ativa).

## Fluxo de entrega

1. `feature/*` -> `develop`: o PR abre sozinho no push. Após o merge: versão `dev-v*` e deploy em DEV.
2. `develop` -> `release`: o PR abre sozinho ao fim do deploy de DEV. Após o merge: versão `hom-v*` e deploy em HOM.
3. `release` -> `main`: o PR abre sozinho ao fim do deploy de HOM. Após o merge e a aprovação: versão `v*` e deploy em PROD.

As versões ficam em [Releases](../../releases). O guia de configuração está em [docs/SETUP.md](docs/SETUP.md).

## Desenvolvimento local

```bash
npm install
npm run dev
```

Crie um `.env.local` (ignorado pelo git) com a variável `BFF_URL`.
