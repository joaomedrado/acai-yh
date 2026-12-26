import type { ReactNode } from "react";

export interface IAuthCardProps {
  badge: string;
  title: string;
  subtitle: string;
  footerText: string;
  linkLabel: string;
  linkHref: string;
  children: ReactNode;
}
