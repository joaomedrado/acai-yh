export class ApiError extends Error {
  // Sobrescreve o nome para distinguir de um Error comum em logs.
  override readonly name = "ApiError";

  constructor(
    /** Status HTTP; 0 significa falha de rede (não houve resposta). */
    readonly status: number,
    readonly code: string,
    override readonly message: string,
    readonly details?: unknown,
  ) {
    super(message);
  }
}
