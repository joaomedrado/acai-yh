import { connection } from "next/server";
import { testeFacade } from "@/facade/teste/teste.facade";
import type { IStatusView } from "@/interface/teste/client/IStatusView";
import type { IHealth } from "@/interface/teste/server/IHealth";
import { ApiError } from "@/lib/api-error";
import { StatusBadge } from "./components/status-badge";
import styles from "./teste.module.scss";

// Regra de negócio da tela: como cada retorno da facade vira texto.
const describeHealth = (health: IHealth): IStatusView =>
  health.online
    ? { online: true, label: "API online" }
    : { online: false, label: "A API respondeu, mas não está saudável" };

const describeError = (error: unknown): IStatusView => {
  if (!(error instanceof ApiError)) {
    return { online: false, label: "Erro inesperado" };
  }

  switch (error.code) {
    case "network_error":
      return { online: false, label: "Falha de conexão com o servidor" };
    case "http_error":
      return { online: false, label: `A API respondeu com erro ${error.status}` };
    case "invalid_body":
      return { online: false, label: "O servidor enviou uma resposta inválida" };
    default:
      return { online: false, label: "Erro inesperado" };
  }
};

export const Teste = async () => {
  // Sem isto, o build tentaria chamar a API ao pré-renderizar a página.
  await connection();

  let view: IStatusView;
  try {
    view = describeHealth(await testeFacade.checkHealth());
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
