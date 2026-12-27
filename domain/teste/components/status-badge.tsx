import type { IStatusBadgeProps } from "@/interface/teste/client/IStatusBadgeProps";
import styles from "../teste.module.scss";

// Componente "burro": só desenha o que recebe. Não sabe de API nem de regra.
export const StatusBadge = ({ online, label }: IStatusBadgeProps) => (
  <span className={`${styles.badge} ${online ? styles.online : styles.offline}`}>
    {label}
  </span>
);
