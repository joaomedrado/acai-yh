"use server";

import { signInSchema } from "@/domain/auth/sign-in/sign-in.schema";
import { signUpSchema } from "@/domain/auth/sign-up/sign-up.schema";
import { authFacade } from "@/facade/auth/auth.facade";
import type { IActionResult } from "@/interface/auth/IActionResult";
import type { ISignIn } from "@/interface/auth/ISignIn";
import type { ISignUp } from "@/interface/auth/ISignUp";
import { ApiError } from "@/lib/api-error";
import { session } from "@/lib/session";

export const signInAction = async (credentials: ISignIn): Promise<IActionResult> => {
  // A action é um endpoint público: o navegador pode enviar qualquer coisa, sem passar pelo formulário.
  const parsed = signInSchema.safeParse(credentials);
  if (!parsed.success) return toValidationFailure(parsed.error.issues[0].message);

  try {
    const token = await authFacade.signIn(parsed.data);
    await session.criar(token);

    return { ok: true };
  } catch (error) {
    return toFailure(error);
  }
};

export const signUpAction = async (newUser: ISignUp): Promise<IActionResult> => {
  // Confirmar a senha é do formulário: aqui ela só completa o schema.
  const parsed = signUpSchema.safeParse({
    fullName: newUser?.data?.full_name,
    email: newUser?.email,
    password: newUser?.password,
    confirmPassword: newUser?.password,
  });
  if (!parsed.success) return toValidationFailure(parsed.error.issues[0].message);

  // Só os campos validados seguem: extras, como `role`, são descartados.
  const { fullName, email, password } = parsed.data;

  try {
    const token = await authFacade.signUp({ email, password, data: { full_name: fullName } });
    await session.criar(token);

    return { ok: true };
  } catch (error) {
    return toFailure(error);
  }
};

export const signOutAction = async (): Promise<IActionResult> => {
  try {
    const token = await session.ler();

    if (token) {
      try {
        await authFacade.signOut(token.access_token);
      } catch {
        // Falha ao revogar não impede o usuário de sair.
      }
    }

    await session.apagar();
    return { ok: true };
    
  } catch (error) {
    return toFailure(error);
  }
};

const toValidationFailure = (message: string): IActionResult => ({
  ok: false,
  code: "validation_error",
  message,
});

const toFailure = (error: unknown): IActionResult => {
  if (error instanceof ApiError) {
    return { ok: false, code: error.code, message: error.message };
  }

  return {
    ok: false,
    code: "unexpected_error",
    message: "Erro inesperado. Tente novamente.",
  };
};