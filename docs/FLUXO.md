# Fluxo de trabalho

1. Criar `feature/<nome>` a partir de `develop` e dar push: o PR para `develop` abre sozinho.
2. Merge em `develop`: deploy em DEV.
3. PR `develop` -> `release`: após o merge, deploy em HOM.
4. PR `release` -> `main`: após o merge, deploy em PROD e tag/release no GitHub.

Variáveis de ambiente ficam em `.env.local` (ignorado pelo git). Use `.env.example` como modelo.
