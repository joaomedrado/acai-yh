import Link from "next/link";
import { Button } from "@/components/button/button";
import type { ILayoutProps } from "@/interface/components/layout/client/ILayoutProps";

// Celular: o header e o footer ficam fixos, e só o conteúdo rola.
// Web (md): o voltar some, e o conteúdo e o footer seguem o fluxo normal da página.
export const Layout = ({ header, footer, className, children }: ILayoutProps) => {
  return (
    <div className={["flex w-full flex-col max-md:h-dvh", className].filter(Boolean).join(" ")}>
      <header className="shrink-0 px-6 pt-4 pb-2 md:hidden">
        <div className="mt-safe-t">
          {header?.backHref && (
            <Link
              className="grid size-11 place-items-center rounded-full border border-primary-ring text-primary hover:bg-primary-soft focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary-ring"
              href={header.backHref}
              aria-label="Voltar"
              replace
            >
              <svg
                className="size-5"
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </Link>
          )}
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-6 pt-3 pb-6 md:contents">
        {children}
      </div>

      <footer className="shrink-0 px-6 pt-3 pb-6 md:contents">
        <div className="mb-safe-b md:contents">
          {footer?.action && <Button {...footer.action} />}
          {footer?.content}
        </div>
      </footer>
    </div>
  );
};
