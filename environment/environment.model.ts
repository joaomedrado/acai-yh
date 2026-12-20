/** Formato de todos os arquivos environment (dev, hom, prod e o ativo). */
export interface Environment {
  /** URL base completa do BFF (Edge Function do Supabase). */
  readonly urlBase: string
}
