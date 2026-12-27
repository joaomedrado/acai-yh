import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { JourneyLayout } from "./journey-layout";

afterEach(cleanup);

describe("JourneyLayout", () => {
  it("mostra o voltar, o conteúdo e a ação, nesta ordem", () => {
    render(
      <JourneyLayout backHref="/anterior" footer={<button type="button">Continuar</button>}>
        <p>Conteúdo da tela</p>
      </JourneyLayout>,
    );

    const back = screen.getByRole("link", { name: "Voltar" });
    const content = screen.getByText("Conteúdo da tela");
    const action = screen.getByRole("button", { name: "Continuar" });

    expect(back.getAttribute("href")).toBe("/anterior");
    expect(back.compareDocumentPosition(content)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(content.compareDocumentPosition(action)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });
});
