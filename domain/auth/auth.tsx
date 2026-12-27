"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./auth.module.scss";
import { HeroCarrossel } from "./components/hero-carrossel/hero-carrossel";

const SIGN_IN_PATH = "/auth/sign-in";

export const Auth = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const isSignIn = pathname === SIGN_IN_PATH;
  const [previousPathname, setPreviousPathname] = useState(pathname);
  // A abertura só aparece para quem chega direto no login.
  const [started, setStarted] = useState(!isSignIn);
  // Na primeira carga nada anima.
  const [moved, setMoved] = useState(false);
  const sheet = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  if (pathname !== previousPathname) {
    setPreviousPathname(pathname);
    setStarted(true);
    setMoved(true);
  }

  // O stage só vale no celular: a partir de md, o CSS ignora o atributo.
  const stage = !isSignIn ? "full" : started ? "half" : "welcome";

  // A folha é a mesma em todas as rotas, então a rolagem da tela anterior precisa voltar ao topo.
  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 0;
  }, [pathname]);

  const start = () => {
    setStarted(true);
    setMoved(true);
    // O botão some: o foco vai para a folha, sem abrir o teclado.
    requestAnimationFrame(() => sheet.current?.focus({ preventScroll: true }));
  };

  return (
    <main
      className={`${styles.auth} group/auth relative h-dvh overflow-clip bg-primary-strong md:grid md:h-auto md:min-h-dvh md:grid-cols-2 md:overflow-visible md:bg-bg`}
      data-stage={stage}
      data-moved={moved}
    >
      <HeroCarrossel />

      <button
        className={`${styles.start} absolute inset-x-6 bottom-6 z-1 mb-safe-b h-13 cursor-pointer rounded-full bg-on-primary text-base font-bold text-primary-strong focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-surface md:hidden`}
        type="button"
        onClick={start}
      >
        Começar
      </button>

      <section
        className={`${styles.sheet} z-2 rounded-t-xl bg-bg outline-hidden md:z-auto md:flex md:items-center md:justify-center md:rounded-none md:p-8 lg:p-14`}
        tabIndex={-1}
        ref={sheet}
      >
        <div
          className={`${styles.scroller} flex flex-col md:contents`}
          ref={scroller}
        >
          {children}
        </div>
      </section>
    </main>
  );
};
