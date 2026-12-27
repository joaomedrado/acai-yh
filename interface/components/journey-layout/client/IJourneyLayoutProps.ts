import type { ReactNode } from "react";

export interface IJourneyLayoutProps {
  // Tela para onde o botão voltar leva.
  backHref: string;
  // Ação principal da tela, normalmente um Button.
  footer: ReactNode;
  className?: string;
  children: ReactNode;
}
