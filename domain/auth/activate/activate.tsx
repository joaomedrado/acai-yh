"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useState, type FormEvent } from "react";
import { activateAccountAction, resendCodeAction } from "@/actions/auth/auth.actions";
import { Button } from "@/components/button/button";
import { CodeInput } from "@/components/code-input/code-input";
import { Form } from "@/components/form/form";
import { useToast } from "@/components/toast/toast";
import { AuthCard } from "@/domain/auth/components/auth-card/auth-card";
import type { IActivateProps } from "@/interface/auth/client/IActivateProps";

const CODE_LENGTH = 6;
const RESEND_INTERVAL_SECONDS = 60;

export const Activate = ({ email, secondsToResend }: IActivateProps) => {
  const formId = useId();
  const router = useRouter();
  const { showToast, clearToasts } = useToast();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [seconds, setSeconds] = useState(secondsToResend);

  useEffect(() => {
    if (seconds === 0) return;

    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const activate = async (value: string) => {
    clearToasts();
    setLoading(true);

    const result = await activateAccountAction(value);
    setLoading(false);

    if (result.ok) {
      setCode("");
      showToast({ type: "success", title: "Conta ativada", description: "Que bom ter você aqui." });
      router.push("/");
      return;
    }

    showToast({
      type: "error",
      title: "Não foi possível ativar a conta",
      description: result.message ?? "Erro inesperado. Tente novamente.",
      action:
        result.code === "network_error"
          ? { label: "Tentar de novo", onClick: () => activate(value) }
          : undefined,
    });

    // Falha de conexão mantém o código para a nova tentativa.
    if (result.code !== "network_error") setCode("");
    if (result.code === "activation_expired") router.push("/auth/sign-in");
  };

  const handleChange = (value: string) => {
    if (value === code) return;

    setCode(value);
    if (value.length === CODE_LENGTH) activate(value);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    activate(code);
  };

  const resend = async () => {
    clearToasts();
    setResending(true);

    const result = await resendCodeAction();
    setResending(false);

    if (result.ok) {
      setCode("");
      setSeconds(RESEND_INTERVAL_SECONDS);
      showToast({
        type: "information",
        title: "Código reenviado",
        description: "Use o código do e-mail mais recente.",
      });
      return;
    }

    showToast({
      type: "error",
      title: "Não foi possível reenviar",
      description: result.message ?? "Erro inesperado. Tente novamente.",
    });

    if (result.code === "activation_expired") router.push("/auth/sign-in");
  };

  return (
    <AuthCard
      title="Ative sua conta"
      subtitle={
        <>
          Enviamos um código para{" "}
          <strong className="font-bold wrap-anywhere text-text">{email}</strong>
        </>
      }
      footerText="E-mail errado?"
      linkLabel="Voltar ao cadastro"
      linkHref="/auth/sign-up"
      backHref="/auth/sign-up"
      action={
        <Button type="submit" form={formId} disabled={loading || code.length < CODE_LENGTH}>
          {loading ? "Ativando..." : "Ativar conta"}
        </Button>
      }
    >
      <Form className="flex-1 md:flex-initial" id={formId} onSubmit={handleSubmit}>
        <div className="my-auto flex flex-col gap-6 py-6 md:my-0 md:py-0">
          <CodeInput
            label="Código de 6 números"
            value={code}
            readOnly={loading}
            onChange={handleChange}
          />

          <div className="flex flex-col items-center text-center text-base text-text-muted">
            <p>Não recebeu o código?</p>
            <button
              className="min-h-11 cursor-pointer px-3 font-bold text-primary underline underline-offset-4 hover:text-primary-strong focus-visible:rounded-sm focus-visible:outline-3 focus-visible:outline-primary disabled:cursor-not-allowed disabled:text-text-muted disabled:no-underline"
              type="button"
              disabled={seconds > 0 || resending || loading}
              onClick={resend}
            >
              {resending
                ? "Reenviando..."
                : seconds > 0
                  ? `Reenviar código em ${seconds}s`
                  : "Reenviar código"}
            </button>
          </div>
        </div>
      </Form>
    </AuthCard>
  );
};
