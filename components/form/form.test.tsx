import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Form } from "./form";

// Sem `globals: true`, o Testing Library não limpa o DOM sozinho entre os testes.
afterEach(cleanup);

describe("Form", () => {
  it("renderiza os filhos dentro do formulário", () => {
    render(
      <Form aria-label="Entrar">
        <input aria-label="Usuário" />
        <button type="submit">Enviar</button>
      </Form>,
    );

    const form = screen.getByRole("form", { name: "Entrar" });

    expect(form.contains(screen.getByLabelText("Usuário"))).toBe(true);
    expect(form.contains(screen.getByRole("button", { name: "Enviar" }))).toBe(true);
  });

  it("chama o onSubmit ao enviar", () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <Form onSubmit={onSubmit}>
        <button type="submit">Enviar</button>
      </Form>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Enviar" }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("desliga a validação do navegador por padrão", () => {
    render(<Form aria-label="Entrar" />);

    expect((screen.getByRole("form") as HTMLFormElement).noValidate).toBe(true);
  });

  it("deixa religar a validação do navegador", () => {
    render(<Form aria-label="Entrar" noValidate={false} />);

    expect((screen.getByRole("form") as HTMLFormElement).noValidate).toBe(false);
  });

  it("junta o className recebido com a classe própria", () => {
    render(<Form aria-label="Entrar" className="extra" />);

    const classes = screen.getByRole("form").className.split(" ");

    expect(classes).toContain("extra");
    expect(classes.length).toBeGreaterThan(1);
  });
});
