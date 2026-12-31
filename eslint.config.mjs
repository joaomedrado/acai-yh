import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Regra de dependência da arquitetura limpa: `forbidden` é o que a camada NÃO pode importar.
const layer = (name, forbidden, rules = {}) => ({
  files: [`src/${name}/**/*.{ts,tsx}`],
  rules: {
    "no-restricted-imports": [
      "error",
      { patterns: [{ group: forbidden, message: `A camada ${name} não pode importar isto.` }] },
    ],
    ...rules,
  },
});

// domain e application não conhecem React, Next, fetch nem cookie.
const FRAMEWORK = ["react", "react/**", "react-dom", "react-dom/**", "next", "next/**"];
const NO_BROWSER = { "no-restricted-globals": ["error", "fetch", "document"] };

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  layer("domain", ["**/application/**", "**/infra/**", "**/action/**", "**/ui/**", "**/app/**", ...FRAMEWORK], NO_BROWSER),
  layer("application", ["**/infra/**", "**/action/**", "**/ui/**", "**/app/**", ...FRAMEWORK], NO_BROWSER),
  layer("infra", ["**/action/**", "**/ui/**", "**/app/**"]),
  layer("action", ["**/infra/*", "!**/infra/di", "**/ui/**", "**/app/**"]),
  layer("ui", ["**/infra/**", "**/action/**", "**/app/**"]),
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
