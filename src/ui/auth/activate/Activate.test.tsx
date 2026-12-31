import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/ui/components/toast/Toast";
import type { IActivateProps } from "@/ui/auth/interface/IActivateProps";
import { Activate } from "./Activate";

const router = vi.hoisted(() => ({ push: vi.fn() }));

// O componente usa o router do Next, que só existe dentro do app.
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const activateAccountAction = vi.fn<IActivateProps["activateAccountAction"]>();
const resendCodeAction = vi.fn<IActivateProps["resendCodeAction"]>();

// O jsdom não tem matchMedia, usado pelo ToastProvider.
vi.stubGlobal("matchMedia", () => ({
  matches: true,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
}));

const renderActivate = (secondsToResend = 0) =>
  render(
    <Activate
      email="ana@email.com"
      secondsToResend={secondsToResend}
      activateAccountAction={activateAccountAction}
      resendCodeAction={resendCodeAction}
    />,
    { wrapper: ToastProvider },
  );

const codeInput = () => screen.getByLabelText<HTMLInputElement>("Código de 6 números");

// O act assíncrono espera a Server Action responder.
const type = (value: string) =>
  act(async () => {
    fireEvent.change(codeInput(), { target: { value } });
  });

beforeEach(() => {
  vi.useFakeTimers();
});

// Sem `globals: true`, o Testing Library não limpa o DOM sozinho entre os testes.
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.resetAllMocks();
});

describe("Activate", () => {
  it("mostra o e-mail que recebeu o código", () => {
    renderActivate();

    expect(screen.getByRole("heading", { name: "Ative sua conta" })).toBeTruthy();
    expect(screen.getByText("ana@email.com")).toBeTruthy();
  });

  it("envia sozinho no sexto número e vai para o início", async () => {
    activateAccountAction.mockResolvedValue({ ok: true });
    renderActivate();

    await type("48291");
    expect(activateAccountAction).not.toHaveBeenCalled();

    await type("482913");
    expect(activateAccountAction).toHaveBeenCalledExactlyOnceWith("482913");
    expect(router.push).toHaveBeenCalledWith("/");
  });

  it("código errado limpa as caixas e mostra o toast", async () => {
    activateAccountAction.mockResolvedValue({
      ok: false,
      code: "invalid_code",
      message: "Confira os números ou peça outro código.",
    });
    renderActivate();
    await type("111111");

    expect(codeInput().value).toBe("");
    expect(screen.getByText("Confira os números ou peça outro código.")).toBeTruthy();
    expect(router.push).not.toHaveBeenCalled();
  });

  it("falha de conexão mantém o código", async () => {
    activateAccountAction.mockResolvedValue({ ok: false, code: "network_error" });
    renderActivate();
    await type("482913");

    expect(codeInput().value).toBe("482913");
    expect(screen.getByRole("button", { name: "Tentar de novo" })).toBeTruthy();
  });

  it("ativação vencida volta para o login", async () => {
    activateAccountAction.mockResolvedValue({ ok: false, code: "activation_expired" });
    renderActivate();
    await type("482913");

    expect(router.push).toHaveBeenCalledWith("/auth/sign-in");
  });

  it("reenviar fica parado até a contagem acabar e recomeça depois do envio", async () => {
    resendCodeAction.mockResolvedValue({ ok: true });
    renderActivate(2);

    const resend = screen.getByRole<HTMLButtonElement>("button", { name: "Reenviar código em 2s" });
    expect(resend.disabled).toBe(true);

    await act(() => vi.advanceTimersByTimeAsync(1000));
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(resend.disabled).toBe(false);

    await act(async () => {
      fireEvent.click(resend);
    });
    expect(resendCodeAction).toHaveBeenCalledOnce();
    expect(resend.textContent).toBe("Reenviar código em 60s");
    expect(resend.disabled).toBe(true);
  });
});
