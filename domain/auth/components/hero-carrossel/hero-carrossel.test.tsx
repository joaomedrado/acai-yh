import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HeroCarrossel } from "./hero-carrossel";

// Sem `globals: true`, o Testing Library não limpa o DOM sozinho entre os testes.
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const FOTO_1 = "Casal dividindo uma tigela de açaí";
const FOTO_2 = "Mulher saboreando um copo de açaí";
const FOTO_3 = "Crianças mostrando um copo de açaí em camadas";

// Alt da foto que está na frente (as três ficam no DOM, empilhadas, para o crossfade).
const fotoAtiva = (container: HTMLElement) =>
  container.querySelector("[data-ativo='true'] img")?.getAttribute("alt");

const barraAtual = (container: HTMLElement) =>
  container.querySelector("[data-estado='atual']") as HTMLElement;

// Simula o fim da animação da barra. O React no jsdom escuta o nome com prefixo
// (webkitAnimationEnd), enquanto os navegadores usam animationend: dispara os dois,
// e só um deles tem ouvinte em cada ambiente, então a troca acontece uma única vez.
const terminarBarra = (container: HTMLElement) => {
  const barra = barraAtual(container);
  fireEvent(barra, new Event("animationend", { bubbles: true }));
  fireEvent(barra, new Event("webkitAnimationEnd", { bubbles: true }));
};

describe("HeroCarrossel", () => {
  it("começa no primeiro slide, com uma barra atual e as demais em espera", () => {
    const { container } = render(<HeroCarrossel />);

    expect(fotoAtiva(container)).toBe(FOTO_1);
    expect(container.querySelectorAll("[data-estado='atual']").length).toBe(1);
    expect(container.querySelectorAll("[data-estado='espera']").length).toBe(2);
    expect(container.querySelectorAll("[data-estado='feito']").length).toBe(0);
  });

  it("avança sozinho quando a barra do slide termina de encher", () => {
    const { container } = render(<HeroCarrossel />);

    terminarBarra(container);

    expect(fotoAtiva(container)).toBe(FOTO_2);
    expect(container.querySelectorAll("[data-estado='feito']").length).toBe(1);
  });

  it("volta ao primeiro slide depois do último", () => {
    const { container } = render(<HeroCarrossel />);

    terminarBarra(container);
    terminarBarra(container);
    expect(fotoAtiva(container)).toBe(FOTO_3);

    terminarBarra(container);
    expect(fotoAtiva(container)).toBe(FOTO_1);
  });

  it("toque rápido nas zonas avança e volta de slide", () => {
    const { container } = render(<HeroCarrossel />);

    fireEvent.click(screen.getByRole("button", { name: "Próximo slide" }));
    expect(fotoAtiva(container)).toBe(FOTO_2);

    fireEvent.click(screen.getByRole("button", { name: "Slide anterior" }));
    expect(fotoAtiva(container)).toBe(FOTO_1);

    // Voltar no primeiro dá a volta para o último.
    fireEvent.click(screen.getByRole("button", { name: "Slide anterior" }));
    expect(fotoAtiva(container)).toBe(FOTO_3);
  });

  it("segurar pausa e soltar retoma, sem trocar de slide", () => {
    vi.spyOn(Date, "now").mockReturnValueOnce(1000).mockReturnValueOnce(2000);
    const { container } = render(<HeroCarrossel />);
    const hero = screen.getByRole("region", { name: "Destaques" });
    const zona = screen.getByRole("button", { name: "Próximo slide" });

    fireEvent.pointerDown(zona);
    expect(hero.getAttribute("data-pausado")).toBe("true");

    fireEvent.pointerUp(zona);
    expect(hero.getAttribute("data-pausado")).toBe("false");

    // O clique que o navegador dispara depois de segurar é ignorado.
    fireEvent.click(zona);
    expect(fotoAtiva(container)).toBe(FOTO_1);
  });

  it("empilha as três fotos, só a atual visível para leitores de tela, com o texto do slide atual", () => {
    const { container } = render(<HeroCarrossel />);

    expect(container.querySelectorAll("[data-ativo] img").length).toBe(3);
    expect(container.querySelectorAll("[data-ativo][aria-hidden='true'] img").length).toBe(2);
    expect(fotoAtiva(container)).toBe(FOTO_1);
    expect(screen.queryByText("Açaí YH")).toBeNull();
    expect(screen.getByText("Seu açaí, do seu jeito.")).toBeTruthy();
    expect(screen.getByText("Escolha o copo e as frutas.")).toBeTruthy();
    expect(container.querySelectorAll("p").length).toBe(2);
  });
});
