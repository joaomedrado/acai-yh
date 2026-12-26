import type { ReactNode } from "react";

interface IAuthCardProps {
  badge: string;
  title: string;
  subtitle: string;
  footerText: string;
  linkLabel: string;
  linkHref: string;
  children: ReactNode;
}

export const AuthCard = ({
  badge,
  title,
  subtitle,
  footerText,
  linkLabel,
  linkHref,
  children,
}: IAuthCardProps) => {
  return (
    <div className="flex w-full flex-1 flex-col gap-5 md:max-w-110 md:flex-initial md:gap-7 md:rounded-lg md:border md:border-border-soft md:bg-surface md:p-7 md:shadow-card lg:p-10">
      <header className="flex flex-col items-start gap-2 md:gap-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-success-bg px-3 py-1.5 text-badge font-bold text-success-text">
          <span className="size-2 rounded-full bg-success-dot" aria-hidden="true" />
          {badge}
        </span>
        <h1 className="font-display text-display-sm font-extrabold text-balance md:text-display-lg">
          {title}
        </h1>
        <p className="hidden text-base text-text-muted md:block">{subtitle}</p>
      </header>

      {children}

      <p className="mt-auto mb-safe-b text-center text-base text-text-muted md:mt-0">
        {footerText}{" "}
        <a
          className="font-bold text-primary underline hover:text-primary-strong"
          href={linkHref}
        >
          {linkLabel}
        </a>
      </p>
    </div>
  );
};
