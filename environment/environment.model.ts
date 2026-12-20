/** Formato do arquivo `environment.ts` (equivalente ao environment do Angular). */
export interface Environment {
  /** URL base do BFF (Edge Function do Supabase). Uso somente no servidor. */
  readonly bffUrl: string
}
