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

## Jornadas
- Cada área do app é uma jornada, com o mesmo nome de pasta em todas as camadas. Modelo: `auth`.
- `app/<jornada>/`: só rota. `layout.tsx` liga a moldura, e cada `page.tsx` lê cookie ou parâmetro, redireciona e chama uma tela do `domain`. Sem visual, estado ou `"use client"`.
- `domain/<jornada>/<jornada>.tsx`: a moldura, montada entre as telas. `domain/<jornada>/<tela>/`: `<tela>.tsx`, `<tela>.test.tsx` e, com formulário, `<tela>.schema.ts`. `domain/<jornada>/components/`: o que só a jornada usa.
- `interface/<jornada>/client` para props, `interface/<jornada>/server` para action, facade e service.
- Uma jornada nunca importa de outra. O que uma segunda jornada precisar vira global em `components/`.
- Tela com voltar e ação usa `components/layout`. O voltar vai em `header.backHref`, e o botão, em `footer.action`, ligado ao `Form` pelo atributo `form`.
- Jornada que exige login entra em `PROTECTED_PREFIXES`, no `proxy.ts`.

## Segurança (o repositório é público)
- Nada sensível em código, logs, pipeline ou arquivos versionados: ids, senhas, tokens, URLs de ambiente e chaves ficam em arquivos ignorados pelo git.
- O cliente nunca envia preços. Validação de domínio é do cliente, mas o Supabase é o validador final.

## Comandos
- `npm run typecheck`, `npm run lint`, `npm test`.
