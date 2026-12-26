@AGENTS.md

# Regras do projeto (valem para a conversa principal e para os subagentes)

## Fluxo de trabalho
- Antes de QUALQUER modificação no repositório, pergunte se vai na branch atual ou em uma nova. Nunca crie branch por conta própria.
- Crie somente o que foi pedido explicitamente: sem arquivos, camadas, helpers ou testes extras.
- Não faça commit nem push sem pedido.

## Código front end
- Nunca use a palavra-chave `function`: sempre `const nome = (...) => {}`.
- 2 espaços, aspas duplas, ponto e vírgula. Nomes novos em inglês.
- Estilo com Tailwind CSS v4, em classes no TSX, e os tokens do `@theme` de `app/globals.css`. Fontes: Baloo 2 (`font-display`) e Atkinson Hyperlegible Next (corpo). SCSS Module só para o que o Tailwind não resolve, como em `domain/auth/auth.module.scss`.
- Cada componente em pasta própria com `.tsx` e `.test.tsx`. Globais em `components/`, de tela em `domain/`.
- Imports com o alias `@/`.

## Segurança (o repositório é público)
- Nada sensível em código, logs, pipeline ou arquivos versionados: ids, senhas, tokens, URLs de ambiente e chaves ficam em arquivos ignorados pelo git.
- O cliente nunca envia preços. Validação de domínio é do cliente, mas o Supabase é o validador final.

## Comandos
- `npm run typecheck`, `npm run lint`, `npm test`.
