# Configuração do pipeline (uma vez só)

## Fluxo de branches
| Passo | Merge | Resultado |
|---|---|---|
| 1 | `feature/*` → `develop` | deploy **DEV** (preview Vercel, gateway HOM) |
| 2 | `develop` → `release` | deploy **HOM** (preview Vercel, gateway HOM) |
| 3 | `release` → `main` | deploy **PROD** (produção Vercel, gateway PROD) + tag/release no GitHub |

Ao dar push em `feature/*`, o workflow `auto-pr.yml` abre o PR para `develop`.

## Regra de ouro (repo público)
Nada de ID, token, senha, URL-base ou chave entra no repositório, nem em logs, summary ou release.
Valores reais ficam **só** em GitHub Secrets/Environment secrets e na Vercel. Anotações pessoais
com valores reais: arquivos `*.local.md` / `*.private.*` (ignorados pelo git).

## 1. Vercel
- Projeto `acai-yh`; `vercel.json` desliga o deploy automático por Git (quem publica é o Actions).
- Org ID e Project ID: ver `.vercel/project.json` (ignorado) ou Vercel > Settings.
- Token: Vercel > Settings > Tokens (só vai para o GitHub Secrets).

## 2. GitHub: secrets de repositório (Settings > Secrets and variables > Actions)
`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.

## 3. GitHub: ambientes (Settings > Environments)
Em cada ambiente (`dev`, `hom`, `prod`) crie o **secret** `BFF_URL` (aba *Secrets*, não *Variables*:
variáveis aparecem em texto puro nos logs, secrets são mascarados).
| Ambiente | Valor de `BFF_URL` |
|---|---|
| `dev`  | gateway de homologação |
| `hom`  | gateway de homologação |
| `prod` | gateway de produção |
Opcional: variável `ALIAS_DOMAIN` em `dev`/`hom` (domínio fixo público do ambiente).
Em `prod`, ative "Required reviewers".

## 4. GitHub: permitir PR automático
Settings > Actions > General > Workflow permissions: "Read and write" e marque
"Allow GitHub Actions to create and approve pull requests".
Obs.: PRs abertos pelo Actions não disparam o CI sozinhos (limitação do GitHub).
Feche e reabra o PR, ou use um PAT, para o check rodar.

## 5. Branches
Criar `develop`, `release` e `main`. Proteger as três: exigir PR e o check "Lint, tipos e build".
