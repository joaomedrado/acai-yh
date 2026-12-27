"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { signInAction } from "@/actions/auth/auth.actions";
import { Button } from "@/components/button/button";
import { Input } from "@/components/input/input";
import { useToast } from "@/components/toast/toast";
import { ISignIn } from "@/interface/auth/server/ISignIn";
import { Form } from "../../../components/form/form";
import { AuthCard } from "../components/auth-card/auth-card";
import { signInSchema } from "./sign-in.schema";

export const SignIn = () => 
{
  const router = useRouter();
  const { showToast, clearToasts } = useToast();
  const [loading, setLoading] = useState(false);

  const { register,reset, handleSubmit, formState: { errors, isValid }} = useForm<ISignIn> 
  (
    {
      resolver: zodResolver(signInSchema),
      mode: "onTouched",
      defaultValues: { email: "", password: "" },
    }
  );

  const onValid = async ({email, password}: ISignIn) => 
  {
    clearToasts();
    setLoading(true);

    const result = await signInAction({email, password});

    if (result.ok) {
      router.push("/");
      reset()
      setLoading(false);
      return;
    }

    if (result.code === "email_not_confirmed") {
      showToast({ type: "information", title: "Ative sua conta", description: result.message });
      router.push("/auth/activate");
      reset();
      setLoading(false);
      return;
    }

    showToast({
      type: "error",
      title: "Não foi possível entrar",
      description: result.message ?? "Erro inesperado. Tente novamente.",
      // Só falha de conexão oferece nova tentativa, com os mesmos dados.
      action:
        result.code === "network_error"
          ? { label: "Tentar de novo", onClick: () => onValid({ email, password }) }
          : undefined,
    });
    reset(
      { email, password: ''},
      {keepDefaultValues : true}
    )
    setLoading(false);
  };

  return (
    <AuthCard
      title="Entrar"
      subtitle="Use seu e-mail para continuar."
      footerText="Ainda não tem conta?"
      linkLabel="Criar conta"
      linkHref="/auth/sign-up"
    >
      <Form onSubmit={handleSubmit(onValid)}>
        <Input
          label="E-mail"
          type="text"
          autoComplete="username"
          placeholder="voce@email.com"
          error={errors.email?.message}
          {...register("email")}
        />

        <Input
          label="Senha"
          type="password"
          autoComplete="current-password"
          placeholder="sua senha"
          error={errors.password?.message}
          {...register("password")}
        />

        <Button type="submit" disabled={loading || !isValid}>
          {loading ? "Entrando..." : "Entrar"}
        </Button>
      </Form>
    </AuthCard>
  );
};
