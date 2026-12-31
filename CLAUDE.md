@AGENTS.md

# Regras do projeto (valem para a conversa principal e para os subagentes)

## Fluxo de trabalho
- Antes de QUALQUER modificação no repositório, pergunte se vai na branch atual ou em uma nova. Nunca crie branch por conta própria.
- Crie somente o que foi pedido explicitamente: sem arquivos, camadas, helpers ou testes extras.
- Não faça commit nem push sem pedido.

## Código front end
- Nunca use a palavra-chave `function`: sempre `const nome = (...) => {}`.
- 2 espaços, aspas duplas, ponto e vírgula. Nomes novos em inglês.
- Estilo com Tailwind CSS v4, em classes no TSX, e os tokens do `@theme` de `src/app/globals.css`. Fontes: Baloo 2 (`font-display`) e Atkinson Hyperlegible Next (corpo). SCSS Module só para o que o Tailwind não resolve, como em `src/ui/auth/Auth.module.scss`.
- Pastas em minúsculas, com hífen entre as palavras (`hero-carrossel/`). Arquivos em PascalCase (`HeroCarrossel.tsx`), menos os que o Next exige: `page.tsx`, `layout.tsx`, `globals.css` e `proxy.ts`.
- Cada componente em pasta própria com `.tsx` e `.test.tsx`. Globais em `src/ui/components/`, de tela em `src/ui/<jornada>/`.
- Imports com o alias `@/`.

## Camadas
- O código fica em `src/`, e o alias `@/` aponta para lá. `public/`, `.env.local` e as configurações ficam na raiz.
- `src/domain`: entidades (`<Nome>Entity.ts`), schemas e `AppError`. Não importa nenhuma outra camada.
- Entidade: campos `private` com `_`, atribuídos no construtor, e `get` para ler. `set` só no campo que muda depois de criado, sempre com validação; os outros são `readonly`. O método que confere dados de formulário se chama `validar`. Nunca passe a entidade inteira para `JSON.stringify` ou para o Service: monte o objeto campo a campo.
- `src/application`: um use case por pasta, em `use-case/<jornada>/<nome>/<Nome>UseCase.ts`, e os contratos em `use-case/<jornada>/interface/`. `interface/` é comum a todas. Importa só `domain`.
- `src/infra`: Supabase, cookies, env e a lógica do proxy. Em `api/<jornada>/`, o Service faz a chamada e a Facade trata os erros HTTP. `di/<Jornada>Dependencies.ts` monta os use cases com as peças reais. Importa `application` e `domain`.
- `src/ui`: telas e componentes. Importa `application` e `domain`, e recebe a action por prop.
- `src/action`: as Server Actions, em `<jornada>/<Jornada>Actions.ts`. Valida pela entidade, chama o use case e devolve `IAction`, sem regra de negócio. Importa `application`, `domain` e, da `infra`, só `infra/di`.
- `src/app`: só rotas do Next. Entrega a action à tela por prop. Pode importar todas.
- `domain` e `application` não usam React, Next, `fetch` nem cookie. O ESLint barra import na direção errada.

## Jornadas
- Cada área do app é uma jornada, com o mesmo nome em todas as camadas. Modelo: `auth`. Crie só as camadas que ela usa.
- `src/app/<jornada>/`: `layout.tsx` liga a moldura, e cada `page.tsx` lê cookie ou parâmetro, redireciona e entrega a action à tela. Sem visual, estado ou `"use client"`.
- `src/ui/<jornada>/<Jornada>.tsx`: a moldura. `src/ui/<jornada>/<tela>/`: a tela e o teste. `components/`: o que só a jornada usa. `interface/`: as props.
- Uma jornada nunca importa de outra. O que uma segunda jornada precisar vira global em `src/ui/components/`.
- Tela com voltar e ação usa `src/ui/components/layout`. O voltar vai em `header.backHref`, e o botão, em `footer.action`, ligado ao `Form` pelo atributo `form`.
- Jornada que exige login entra em `PROTECTED_PREFIXES`, em `src/infra/proxy/Proxy.ts`.

## Segurança (o repositório é público)
- Nada sensível em código, logs, pipeline ou arquivos versionados: ids, senhas, tokens, URLs de ambiente e chaves ficam em arquivos ignorados pelo git.
- O cliente nunca envia preços. Validação de domínio é do cliente, mas o Supabase é o validador final.

## Comandos
- `npm run typecheck`, `npm run lint`, `npm test`.
