import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Layout } from "./layout";

afterEach(cleanup);

describe("Layout", () => {
  it("mostra o voltar, o conteúdo e a ação, nesta ordem", () => {
    render(
      <Layout header={{ backHref: "/anterior" }} footer={{ action: { children: "Continuar" } }}>
        <p>Conteúdo da tela</p>
      </Layout>,
    );

    const back = screen.getByRole("link", { name: "Voltar" });
    const content = screen.getByText("Conteúdo da tela");
    const action = screen.getByRole("button", { name: "Continuar" });

    expect(back.getAttribute("href")).toBe("/anterior");
    expect(back.compareDocumentPosition(content)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(content.compareDocumentPosition(action)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("sem header e footer, mostra só o conteúdo", () => {
    render(
      <Layout>
        <p>Conteúdo da tela</p>
      </Layout>,
    );

    expect(screen.getByText("Conteúdo da tela")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Voltar" })).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
