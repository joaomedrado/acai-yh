import type { HealthStatus } from "@/interface/teste/client/HealthStatus";
import type { IStatusView } from "@/interface/teste/client/IStatusView";
import type { ITesteConteudoProps } from "@/interface/teste/client/ITesteConteudoProps";
import styles from "../teste.module.scss";
import { StatusBadge } from "./status-badge";

// Regra de negócio da tela: como cada resultado da facade vira texto.
const describeHealth = (result: HealthStatus): IStatusView => {
  if (result.ok) {
    return result.data.online
      ? { online: true, label: "API online" }
      : { online: false, label: "A API respondeu, mas não está saudável" };
  }

  switch (result.reason) {
    case "network":
      return { online: false, label: "Falha de conexão com o servidor" };
    case "http":
      return { online: false, label: `A API respondeu com erro ${result.status}` };
    case "invalid-body":
      return { online: false, label: "O servidor enviou uma resposta inválida" };
  }
};

// Componente SÍNCRONO: recebe o dado pronto e decide o que mostrar.
// Por ser síncrono, dá para testar com Vitest + Testing Library (async não dá).
export const TesteConteudo = ({ result }: ITesteConteudoProps) => {
  const view = describeHealth(result);

  return (
    <section className={styles.card}>
      <h1 className={styles.title}>Teste de conexão</h1>
      <StatusBadge online={view.online} label={view.label} />
    </section>
  );
};
