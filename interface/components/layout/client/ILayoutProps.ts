import type { ComponentProps, ReactNode } from "react";

export interface ILayoutProps {
  // Com backHref, mostra o botão voltar, que leva para essa tela.
  header?: { backHref?: string };
  // Com action, mostra o botão de ação. O content aparece abaixo dele.
  footer?: { action?: ComponentProps<"button">; content?: ReactNode };
  className?: string;
  children: ReactNode;
}
