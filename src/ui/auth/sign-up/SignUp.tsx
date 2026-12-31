"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Input } from "@/ui/components/input/Input";
import { useToast } from "@/ui/components/toast/Toast";
import { Form } from "@/ui/components/form/Form";
import { AuthCard } from "../components/auth-card/AuthCard";
import { useForm } from "react-hook-form";
import { SignUpForm, signUpSchema } from "@/domain/auth/schema/SignUpSchema";
import type { ISignUpProps } from "@/ui/auth/interface/ISignUpProps";
import { zodResolver } from "@hookform/resolvers/zod";

export const SignUp = ({ signUpAction }: ISignUpProps) => {
  const formId = useId();
  const router = useRouter();
  const { showToast, clearToasts } = useToast();
  const [loading, setLoading] = useState(false);

  const { register, reset, handleSubmit, formState: { errors, isValid } } = useForm<SignUpForm>(
    {
      resolver: zodResolver(signUpSchema),
      mode: 'onTouched',
      defaultValues: { fullName: "", email: "", password: "", confirmPassword: "" }
    }
  );

  const onValid = async ({ fullName, email, password, confirmPassword }: SignUpForm) => {
    clearToasts();
    setLoading(true);

    const result = await signUpAction({ fullName, email, password, confirmPassword });

    if (result.ok) 
    {
      router.push(result.code === "activation_required" ? "/auth/activate" : "/");
      reset()
      setLoading(false);
      return;
    }

    showToast({
      type: "error",
      title: "Não foi possível criar a conta",
      description: result.message ?? "Erro inesperado. Tente novamente.",
      action:
        result.code === "network_error"
          ? {
              label: "Tentar de novo",
              onClick: () => onValid({ fullName, email, password, confirmPassword }),
            }
          : undefined,
    });
    reset(
      { fullName, email, password: "", confirmPassword: "" },
      { keepDefaultValues: true },
    )
    setLoading(false);
  };

  return (
    <AuthCard
      title="Criar conta"
      subtitle="Preencha os dados para começar a montar o seu açaí."
      footerText="Já tem conta?"
      linkLabel="Entrar"
      linkHref="/auth/sign-in"
      backHref="/auth/sign-in"
      action={{
        type: "submit",
        form: formId,
        disabled: loading || !isValid,
        children: loading ? "Criando conta..." : "Criar conta",
      }}
    >
      <Form id={formId} onSubmit={handleSubmit(onValid)}>
        <Input
          label="Nome completo"
          type="text"
          autoComplete="name"
          placeholder="seu nome completo"
          error={errors.fullName?.message}
          {...register('fullName')}
        />

        <Input
          label="E-mail"
          type="email"
          autoComplete="email"
          placeholder="voce@email.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Senha"
          type="password"
          autoComplete="new-password"
          placeholder="crie uma senha"
          error={errors.password?.message}
          {...register('password')}
        />

        <Input
          label="Confirmar senha"
          type="password"
          autoComplete="new-password"
          placeholder="repita a senha"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
      </Form>
    </AuthCard>
  );
};
