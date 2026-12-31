import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

// Sem `globals: true`, o Testing Library não limpa o DOM sozinho entre os testes.
afterEach(cleanup);

describe("Button", () => {
  it("mostra o conteúdo recebido como botão", () => {
    render(<Button>Entrar</Button>);

    expect(screen.getByRole("button", { name: "Entrar" })).toBeTruthy();
  });

  it("chama o onClick ao clicar", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Entrar</Button>);

    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("desabilitado: fica desabilitado e não chama o onClick", () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Entrar
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Entrar" }) as HTMLButtonElement;
    fireEvent.click(button);

    expect(button.disabled).toBe(true);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("type=submit envia o formulário em que está", () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit">Enviar</Button>
      </form>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Enviar" }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("repassa props nativas, como aria-label e data-*", () => {
    render(
      <Button aria-label="Salvar alterações" data-testid="botao">
        Salvar
      </Button>,
    );

    const button = screen.getByTestId("botao");

    expect(button.getAttribute("aria-label")).toBe("Salvar alterações");
  });

  it("junta o className recebido com a classe própria", () => {
    render(<Button className="extra">Entrar</Button>);

    const classes = screen.getByRole("button").className.split(" ");

    expect(classes).toContain("extra");
    expect(classes.length).toBeGreaterThan(1);
  });
});
