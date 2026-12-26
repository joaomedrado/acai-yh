const requireValue = (name: string, value: string | undefined): string => {
  // Só o nome entra na mensagem: o valor não pode vazar em logs de build.
  if (!value) throw new Error(`Variável de ambiente ausente: ${name}`);
  return value;
};

const removeTrailingSlashes = (url: string): string => url.replace(/\/+$/, "");

export const env = {
  // Acesso por extenso: o Next só substitui o texto literal no bundle do navegador.
  apiUrl: removeTrailingSlashes(
    requireValue("NEXT_PUBLIC_API_URL", process.env.NEXT_PUBLIC_API_URL),
  ),
  supabaseUrl: removeTrailingSlashes(
    requireValue("SUPABASE_URL", process.env.SUPABASE_URL),
  ),
  supabasePublishableKey: requireValue(
    "SUPABASE_PUBLISHABLE_KEY",
    process.env.SUPABASE_PUBLISHABLE_KEY,
  ),
} as const;