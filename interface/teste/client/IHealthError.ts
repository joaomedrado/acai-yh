// Falha descrita por um motivo, sem texto de tela: quem decide a mensagem é o domínio.
export interface IHealthError {
  reason: "network" | "http" | "invalid-body";
  // Só vem preenchido quando reason === "http".
  status?: number;
}
