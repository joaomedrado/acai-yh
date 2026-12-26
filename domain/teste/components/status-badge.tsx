import styles from "../teste.module.scss";

type StatusBadgeProps = {
  online: boolean;
  label: string;
};

// Componente "burro": só desenha o que recebe. Não sabe de API nem de regra.
export const StatusBadge = ({ online, label }: StatusBadgeProps) => (
  <span className={`${styles.badge} ${online ? styles.online : styles.offline}`}>
    {label}
  </span>
);
