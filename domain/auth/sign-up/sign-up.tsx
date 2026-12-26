"use client";

import { useRouter } from "next/navigation";
import { useState} from "react";
import { signUpAction } from "@/actions/auth/auth.actions";
import { Button } from "@/components/button/button";
import { Input } from "@/components/input/input";
import { useToast } from "@/components/toast/toast";
import { Form } from "../../../components/form/form";
import { AuthCard } from "../components/auth-card/auth-card";
import { useForm } from "react-hook-form";
import { SignUpForm, signUpSchema } from "./sign-up.schema";
import { zodResolver } from "@hookform/resolvers/zod";

export const SignUp = () => {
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

    const result = await signUpAction({ email, password, data: { full_name: fullName }});

    if (result.ok) 
    {
      router.push("/");
      reset()
      setLoading(false);
      return;
    }

    showToast({
      type: "error",
      title: "Não foi possível criar a conta",
      description: result.message ?? "Erro inesperado. Tente novamente.",
      // Só falha de conexão oferece nova tentativa, com os mesmos dados.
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
      badge="Novo por aqui"
      title="Criar conta"
      subtitle="Preencha os dados para começar a montar o seu açaí."
      footerText="Já tem conta?"
      linkLabel="Entrar"
      linkHref="/auth/sign-in"
    >
      <Form onSubmit={handleSubmit(onValid)}>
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

        <Button type="submit" disabled={loading || !isValid}>
          {loading ? "Criando conta..." : "Criar conta"}
        </Button>
      </Form>
    </AuthCard>
  );
};
