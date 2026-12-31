import { connection } from "next/server";
import type { IStatusView } from "@/ui/teste/interface/IStatusView";
import type { IHealth } from "@/application/use-case/teste/interface/IHealth";
import { AppError } from "@/domain/error/AppError";
import type { ITesteProps } from "@/ui/teste/interface/ITesteProps";
import { StatusBadge } from "./components/StatusBadge";
import styles from "./Teste.module.scss";

// Regra de negócio da tela: como cada retorno do use case vira texto.
const describeHealth = (health: IHealth): IStatusView =>
  health.online
    ? { online: true, label: "API online" }
    : { online: false, label: "A API respondeu, mas não está saudável" };

const describeError = (error: unknown): IStatusView => {
  if (!(error instanceof AppError)) {
    return { online: false, label: "Erro inesperado" };
  }

  switch (error.code) {
    case "network_error":
      return { online: false, label: "Falha de conexão com o servidor" };
    case "http_error":
      return { online: false, label: error.message };
    case "invalid_body":
      return { online: false, label: "O servidor enviou uma resposta inválida" };
    default:
      return { online: false, label: "Erro inesperado" };
  }
};

export const Teste = async ({ checkHealth }: ITesteProps) => {
  // Sem isto, o build tentaria chamar a API ao pré-renderizar a página.
  await connection();

  let view: IStatusView;
  try {
    view = describeHealth(await checkHealth());
  } catch (error) {
    view = describeError(error);
  }

  return (
    <section className={styles.card}>
      <h1 className={styles.title}>Teste de conexão</h1>
      <StatusBadge online={view.online} label={view.label} />
    </section>
  );
};
