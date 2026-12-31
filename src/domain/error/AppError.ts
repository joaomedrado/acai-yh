export class AppError extends Error {
  // Sobrescreve o nome para distinguir de um Error comum em logs.
  override readonly name = "AppError";

  constructor(
    readonly code: string,
    override readonly message: string,
  ) {
    super(message);
  }
}
