import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Input } from "./Input";

// Sem `globals: true`, o Testing Library não limpa o DOM sozinho entre os testes.
afterEach(cleanup);

describe("Input", () => {
  describe("campo", () => {
    it("liga o label ao input", () => {
      render(<Input label="E-mail" />);

      expect(screen.getByLabelText("E-mail")).toBeTruthy();
    });

    it("usa o id recebido", () => {
      render(<Input label="E-mail" id="campo-email" />);

      expect(screen.getByLabelText("E-mail").id).toBe("campo-email");
    });

    it("gera ids diferentes quando não recebe id", () => {
      render(
        <>
          <Input label="Nome" />
          <Input label="E-mail" />
        </>,
      );

      const nome = screen.getByLabelText("Nome");
      const email = screen.getByLabelText("E-mail");

      expect(nome.id).not.toBe("");
      expect(nome.id).not.toBe(email.id);
    });

    it("repassa as props nativas do input", () => {
      render(
        <Input
          label="E-mail"
          name="email"
          type="email"
          placeholder="voce@email.com"
          autoComplete="email"
        />,
      );

      const input = screen.getByLabelText("E-mail") as HTMLInputElement;

      expect(input.name).toBe("email");
      expect(input.type).toBe("email");
      expect(input.placeholder).toBe("voce@email.com");
      expect(input.autocomplete).toBe("email");
    });

    it("mostra o valor recebido e avisa quando o usuário digita", () => {
      const onChange = vi.fn();
      render(<Input label="Nome" value="Maria" onChange={onChange} />);

      const input = screen.getByLabelText("Nome") as HTMLInputElement;
      expect(input.value).toBe("Maria");

      fireEvent.change(input, { target: { value: "Maria Souza" } });

      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it("desabilita o input quando recebe disabled", () => {
      render(<Input label="Nome" disabled />);

      expect((screen.getByLabelText("Nome") as HTMLInputElement).disabled).toBe(true);
    });

    it("junta o className recebido com a classe própria do input", () => {
      render(<Input label="Nome" className="extra" />);

      const classes = screen.getByLabelText("Nome").className.split(" ");

      expect(classes).toContain("extra");
      expect(classes.length).toBeGreaterThan(1);
    });
  });

  describe("erro", () => {
    it("sem erro: não marca o campo como inválido nem mostra mensagem", () => {
      const { container } = render(<Input label="E-mail" />);

      expect(screen.getByLabelText("E-mail").getAttribute("aria-invalid")).toBeNull();
      expect(container.querySelector("p")).toBeNull();
    });

    it("com erro: mostra a mensagem e marca o campo como inválido", () => {
      render(<Input label="E-mail" error="Informe um e-mail válido." />);

      const input = screen.getByLabelText("E-mail");

      expect(screen.getByText("Informe um e-mail válido.")).toBeTruthy();
      expect(input.getAttribute("aria-invalid")).toBe("true");
    });

    it("com erro: liga a mensagem ao campo por aria-describedby", () => {
      render(<Input label="E-mail" error="Informe um e-mail válido." />);

      const input = screen.getByLabelText("E-mail");
      const mensagem = document.getElementById(input.getAttribute("aria-describedby") ?? "");

      expect(mensagem?.textContent).toBe("Informe um e-mail válido.");
    });

    it("sem erro: mantém o aria-describedby recebido", () => {
      render(<Input label="E-mail" aria-describedby="dica" />);

      expect(screen.getByLabelText("E-mail").getAttribute("aria-describedby")).toBe("dica");
    });
  });

  describe("senha", () => {
    it("começa com a senha oculta", () => {
      render(<Input label="Senha" type="password" />);

      expect((screen.getByLabelText("Senha") as HTMLInputElement).type).toBe("password");
      expect(screen.getByRole("button", { name: "Mostrar senha" })).toBeTruthy();
    });

    it("o botão alterna entre mostrar e ocultar a senha", () => {
      render(<Input label="Senha" type="password" />);
      const input = screen.getByLabelText("Senha") as HTMLInputElement;

      fireEvent.click(screen.getByRole("button", { name: "Mostrar senha" }));

      expect(input.type).toBe("text");

      fireEvent.click(screen.getByRole("button", { name: "Ocultar senha" }));

      expect(input.type).toBe("password");
    });

    it("o botão não envia o formulário", () => {
      const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
      render(
        <form onSubmit={onSubmit}>
          <Input label="Senha" type="password" />
        </form>,
      );

      fireEvent.click(screen.getByRole("button", { name: "Mostrar senha" }));

      expect(onSubmit).not.toHaveBeenCalled();
    });

    it("mantém o valor digitado ao mostrar a senha", () => {
      render(<Input label="Senha" type="password" defaultValue="segredo" />);
      const input = screen.getByLabelText("Senha") as HTMLInputElement;

      fireEvent.click(screen.getByRole("button", { name: "Mostrar senha" }));

      expect(input.value).toBe("segredo");
    });

    it("cada campo de senha mostra e oculta de forma independente", () => {
      render(
        <>
          <Input label="Senha" type="password" />
          <Input label="Confirmar senha" type="password" />
        </>,
      );

      fireEvent.click(screen.getAllByRole("button", { name: "Mostrar senha" })[0]);

      expect((screen.getByLabelText("Senha") as HTMLInputElement).type).toBe("text");
      expect((screen.getByLabelText("Confirmar senha") as HTMLInputElement).type).toBe(
        "password",
      );
    });

    it("campos que não são de senha não têm o botão de mostrar", () => {
      render(<Input label="Nome" type="text" />);

      expect(screen.queryByRole("button")).toBeNull();
    });
  });
});
