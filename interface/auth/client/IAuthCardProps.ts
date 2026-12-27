import type { ReactNode } from "react";

export interface IAuthCardProps {
  title: string;
  subtitle: ReactNode;
  footerText: string;
  linkLabel: string;
  linkHref: string;
  // Com backHref, a tela usa o JourneyLayout: voltar no topo e action no rodapé.
  backHref?: string;
  action?: ReactNode;
  children: ReactNode;
}
