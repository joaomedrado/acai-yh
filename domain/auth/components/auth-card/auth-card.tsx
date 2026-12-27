import Link from "next/link";
import { JourneyLayout } from "@/components/journey-layout/journey-layout";
import type { IAuthCardProps } from "@/interface/auth/client/IAuthCardProps";

const CARD_CLASSES =
  "transition-opacity duration-200 ease-out group-data-[moved=true]/auth:max-md:starting:opacity-0 motion-reduce:transition-none md:max-w-110 md:gap-7 md:rounded-lg md:border md:border-border-soft md:bg-surface md:p-7 md:shadow-card lg:p-10";

export const AuthCard = ({
  title,
  subtitle,
  footerText,
  linkLabel,
  linkHref,
  backHref,
  action,
  children,
}: IAuthCardProps) => {
  const heading = (
    <header className="flex flex-col items-start gap-2 md:gap-3">
      <h1 className="font-display text-display-sm font-extrabold text-balance md:text-display-lg">
        {title}
      </h1>
      <p
        className={`${backHref ? "order-first text-sm md:order-none md:text-base" : "hidden text-base md:block"} text-text-muted`}
      >
        {subtitle}
      </p>
    </header>
  );

  const link = (
    <p
      className={`${backHref ? "hidden md:block" : "mt-auto mb-safe-b md:mt-0"} text-center text-base text-text-muted`}
    >
      {footerText}{" "}
      <Link
        className="font-bold text-primary underline hover:text-primary-strong"
        href={linkHref}
      >
        {linkLabel}
      </Link>
    </p>
  );

  if (backHref) {
    return (
      <JourneyLayout
        className={CARD_CLASSES}
        backHref={backHref}
        footer={
          <>
            {/* Na web, o botão fica a 20px dos campos, como em Entrar. */}
            <div className="md:-mt-2">{action}</div>
            {link}
          </>
        }
      >
        {heading}
        {children}
      </JourneyLayout>
    );
  }

  return (
    <div
      className={`flex w-full flex-1 flex-col gap-5 px-6 pt-8 pb-6 md:flex-initial ${CARD_CLASSES}`}
    >
      {heading}
      {children}
      {link}
    </div>
  );
};
