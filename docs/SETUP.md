# Configuração do pipeline (uma vez só)

## Fluxo de branches
| Passo | Merge | Resultado |
|---|---|---|
| 1 | `feature/*` → `develop` | deploy **DEV** (preview Vercel, gateway HOM) |
| 2 | `develop` → `release` | deploy **HOM** (preview Vercel, gateway HOM) |
| 3 | `release` → `main` | deploy **PROD** (produção Vercel, gateway PROD) + tag/release no GitHub |

Ao dar push em `feature/*`, o workflow `auto-pr.yml` abre o PR para `develop`.

## 1. Vercel (já criado)
- Projeto `acai-yh`; `vercel.json` desliga o deploy automático por Git (quem publica é o Actions).
- `VERCEL_ORG_ID`: `team_Zy3Rbxucz6k3vJ4UYfXs6Tub`
- `VERCEL_PROJECT_ID`: `prj_Da5LpA8dbdH0HP7EiK4aDadwg01v`
- `BFF_URL` já definida no projeto: Production = gateway PROD; Preview/Development = gateway HOM.
- Falta só o token: Vercel > Settings > Tokens.

## 2. GitHub: secrets (Settings > Secrets and variables > Actions)
`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.

## 3. GitHub: ambientes (Settings > Environments), variável `BFF_URL`
| Ambiente | BFF_URL |
|---|---|
| `dev`  | https://bgvkhkbwxtxpcpuuhtaa.supabase.co/functions/v1/api (hom) |
| `hom`  | https://bgvkhkbwxtxpcpuuhtaa.supabase.co/functions/v1/api (hom) |
| `prod` | https://qmrxztbfhlsdvnjhxrhx.supabase.co/functions/v1/api (prod) |
Em `prod`, ative "Required reviewers".

## 4. GitHub: permitir PR automático
Settings > Actions > General > Workflow permissions: "Read and write" e marque
"Allow GitHub Actions to create and approve pull requests".
Obs.: PRs abertos pelo Actions não disparam o CI sozinhos (limitação do GitHub).
Feche e reabra o PR, ou use um PAT, para o check rodar.

## 5. Branches
Criar `develop`, `release` e `main`. Proteger as três: exigir PR e o check "Lint, tipos e build".
