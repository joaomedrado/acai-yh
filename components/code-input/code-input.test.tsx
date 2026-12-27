import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CodeInput } from "./code-input";

afterEach(cleanup);

const LABEL = "Código de 6 números";

const type = (value: string) => {
  const onChange = vi.fn();
  render(<CodeInput label={LABEL} value="" onChange={onChange} />);
  fireEvent.change(screen.getByLabelText(LABEL), { target: { value } });

  return onChange;
};

describe("CodeInput", () => {
  it("é um campo só, encontrado pelo nome", () => {
    render(<CodeInput label={LABEL} value="48" onChange={vi.fn()} />);

    expect(screen.getAllByRole("textbox")).toHaveLength(1);
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: LABEL }).value).toBe("48");
  });

  it("descarta letras e espaços ao colar", () => {
    expect(type("a482 913")).toHaveBeenCalledWith("482913");
  });

  it("limita a 6 números", () => {
    expect(type("48291377")).toHaveBeenCalledWith("482913");
  });
});
