import type { IStatusBadgeProps } from "@/ui/teste/interface/IStatusBadgeProps";
import styles from "../Teste.module.scss";

// Componente "burro": só desenha o que recebe. Não sabe de API nem de regra.
export const StatusBadge = ({ online, label }: IStatusBadgeProps) => (
  <span className={`${styles.badge} ${online ? styles.online : styles.offline}`}>
    {label}
  </span>
);
