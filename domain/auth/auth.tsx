import { ReactNode } from "react";
import { HeroCarrossel } from "./components/hero-carrossel/hero-carrossel";

export const Auth = ({children} : {children : ReactNode}) => {
  return (
    <main className="flex min-h-dvh flex-col bg-primary-strong md:grid md:grid-cols-2 md:bg-bg">
      <HeroCarrossel />

      <section className="relative z-1 -mt-9 flex flex-1 items-stretch justify-start rounded-t-xl bg-bg px-6 pt-8 pb-6 md:z-auto md:mt-0 md:items-center md:justify-center md:rounded-none md:p-8 lg:p-14">
        {children}
      </section>
    </main>
  );
};
