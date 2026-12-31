import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider, useToast } from "./Toast";

type ToastOptions = Parameters<ReturnType<typeof useToast>["showToast"]>[0];

// O jsdom não tem matchMedia, que define o limite de toasts (3 no desktop, 1 no mobile).
const mockScreen = (isDesktop: boolean) => {
  vi.stubGlobal("matchMedia", () => ({
    matches: isDesktop,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
};

// Guarda o que o useToast devolve, para o teste chamar como uma tela chamaria.
const renderToasts = () => {
  let api = {} as ReturnType<typeof useToast>;

  const Screen = () => {
    const toast = useToast();
    return (
      <button type="button" onClick={() => (api = toast)}>
        Tela
      </button>
    );
  };

  render(
    <ToastProvider>
      <Screen />
    </ToastProvider>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Tela" }));

  return {
    show: (options: ToastOptions) => act(() => api.showToast(options)),
    clear: () => act(() => api.clearToasts()),
  };
};

const containerOf = (title: string) =>
  screen.getByText(title).closest(".grid[data-state]") as HTMLElement;

// O jsdom não roda transições: simula o fim da que fecha o espaço na pilha.
const endTransition = (title: string) => {
  const event = new Event("transitionend", { bubbles: true });
  Object.defineProperty(event, "propertyName", { value: "grid-template-rows" });
  fireEvent(containerOf(title), event);
};

beforeEach(() => {
  vi.useFakeTimers();
  mockScreen(true);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Toast", () => {
  it("a região existe vazia desde o início", () => {
    renderToasts();

    const region = screen.getByRole("region", { name: "Notificações" });

    expect(region.getAttribute("aria-live")).toBe("polite");
    expect(region.childElementCount).toBe(0);
  });

  it.each([
    ["success", "Sucesso", "status"],
    ["error", "Erro", "alert"],
    ["warning", "Aviso", "alert"],
    ["information", "Informação", "status"],
  ] as const)("tipo %s: mostra a pílula %s com role %s", (type, label, role) => {
    const { show } = renderToasts();

    show({ type, title: "Título", description: "Descrição" });

    const card = screen.getByRole(role);
    expect(card.textContent).toContain(label);
    expect(card.textContent).toContain("Título");
    expect(card.textContent).toContain("Descrição");
  });

  it("fechar inicia a saída e o toast some quando a transição termina", () => {
    const { show } = renderToasts();
    show({ type: "error", title: "Falhou" });

    fireEvent.click(screen.getByRole("button", { name: "Fechar notificação" }));
    expect(containerOf("Falhou").dataset.state).toBe("closing");

    endTransition("Falhou");
    expect(screen.queryByText("Falhou")).toBeNull();
  });

  it("success some em 5s e information em 6s, error e warning ficam", () => {
    const { show } = renderToasts();
    show({ type: "success", title: "Certo" });
    show({ type: "information", title: "Saiba" });
    show({ type: "error", title: "Falhou" });

    act(() => vi.advanceTimersByTime(5000));
    expect(containerOf("Certo").dataset.state).toBe("closing");
    expect(containerOf("Saiba").dataset.state).toBe("open");

    act(() => vi.advanceTimersByTime(60000));
    expect(containerOf("Saiba").dataset.state).toBe("closing");
    expect(containerOf("Falhou").dataset.state).toBe("open");
  });

  it("o tempo pausa com o mouse no cartão e continua de onde parou", () => {
    const { show } = renderToasts();
    show({ type: "success", title: "Certo" });
    const card = screen.getByRole("status");

    act(() => vi.advanceTimersByTime(4000));
    fireEvent.pointerEnter(card);
    act(() => vi.advanceTimersByTime(10000));
    expect(containerOf("Certo").dataset.state).toBe("open");

    fireEvent.pointerLeave(card);
    act(() => vi.advanceTimersByTime(1000));
    expect(containerOf("Certo").dataset.state).toBe("closing");
  });

  it("mensagem igual não duplica, só reinicia o tempo", () => {
    const { show } = renderToasts();
    show({ type: "success", title: "Certo" });
    act(() => vi.advanceTimersByTime(4000));
    show({ type: "success", title: "Certo" });

    expect(screen.getAllByText("Certo").length).toBe(1);

    act(() => vi.advanceTimersByTime(4000));
    expect(containerOf("Certo").dataset.state).toBe("open");

    act(() => vi.advanceTimersByTime(1000));
    expect(containerOf("Certo").dataset.state).toBe("closing");
  });

  it("com ação: não expira, chama a ação e fecha", () => {
    const onClick = vi.fn();
    const { show } = renderToasts();
    show({ type: "success", title: "Certo", action: { label: "Desfazer", onClick } });

    act(() => vi.advanceTimersByTime(60000));
    expect(containerOf("Certo").dataset.state).toBe("open");

    fireEvent.click(screen.getByRole("button", { name: "Desfazer" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(containerOf("Certo").dataset.state).toBe("closing");
  });

  it("ao fechar, o foco volta para onde estava", () => {
    const { show } = renderToasts();
    const origin = screen.getByRole("button", { name: "Tela" });
    origin.focus();
    show({ type: "error", title: "Falhou" });
    expect(document.activeElement).toBe(origin);

    const close = screen.getByRole("button", { name: "Fechar notificação" });
    act(() => close.focus());
    fireEvent.click(close);

    expect(document.activeElement).toBe(origin);
  });

  it("clearToasts fecha os visíveis e descarta os que esperavam", () => {
    const { show, clear } = renderToasts();
    ["A", "B", "C", "D"].forEach((title) => show({ type: "error", title }));

    clear();

    ["A", "B", "C"].forEach((title) =>
      expect(containerOf(title).dataset.state).toBe("closing"),
    );
    expect(screen.queryByText("D")).toBeNull();
  });

  describe("fila", () => {
    it("desktop: mostra três, a mais nova em cima, e a quarta espera", () => {
      const { show } = renderToasts();
      ["A", "B", "C", "D"].forEach((title) => show({ type: "error", title }));

      const titles = screen.getAllByRole("alert").map((card) => card.querySelector("p")?.textContent);
      expect(titles).toEqual(["C", "B", "A"]);

      fireEvent.click(screen.getAllByRole("button", { name: "Fechar notificação" })[2]);
      expect(screen.getByText("D")).toBeTruthy();
    });

    it("mobile: success cede o lugar para a mensagem nova", () => {
      mockScreen(false);
      const { show } = renderToasts();
      show({ type: "success", title: "Certo" });
      show({ type: "error", title: "Falhou" });

      expect(containerOf("Certo").dataset.state).toBe("closing");
      expect(containerOf("Falhou").dataset.state).toBe("open");
    });

    it("mobile: error fica e conta quantas esperam", () => {
      mockScreen(false);
      const { show } = renderToasts();
      show({ type: "error", title: "Falhou" });
      show({ type: "success", title: "Certo" });

      expect(screen.queryByText("Certo")).toBeNull();
      expect(screen.getByText("Mais 1")).toBeTruthy();

      fireEvent.click(screen.getByRole("button", { name: "Fechar notificação" }));
      expect(containerOf("Certo").dataset.state).toBe("open");
      expect(screen.queryByText("Mais 1")).toBeNull();
    });
  });
});
