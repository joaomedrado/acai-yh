"use server";

import { activateSchema } from "@/domain/auth/activate/activate.schema";
import { signInSchema } from "@/domain/auth/sign-in/sign-in.schema";
import { signUpSchema } from "@/domain/auth/sign-up/sign-up.schema";
import { authFacade } from "@/facade/auth/auth.facade";
import type { IAction } from "@/interface/action/server/IAction";
import type { ISignIn } from "@/interface/auth/server/ISignIn";
import type { ISignUp } from "@/interface/auth/server/ISignUp";
import { toFailure, toValidationFailure } from "@/lib/action-failure";
import { ApiError } from "@/lib/api-error";
import { pendingActivation } from "@/lib/pending-activation";
import { session } from "@/lib/session";

export const signInAction = async (credentials: ISignIn): Promise<IAction> => {
  // A action é um endpoint público: o navegador pode enviar qualquer coisa, sem passar pelo formulário.
  const parsed = signInSchema.safeParse(credentials);
  if (!parsed.success) return toValidationFailure(parsed.error.issues[0].message);

  try {
    const token = await authFacade.signIn(parsed.data);
    await session.criar(token);

    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError && error.code === "email_not_confirmed") {
      try {
        await authFacade.resendCode(parsed.data.email);
      } catch {
        // Se o reenvio falhar, a pessoa pede outro código na tela de ativação.
      }
      await pendingActivation.create(parsed.data.email);
    }

    return toFailure(error);
  }
};

export const signUpAction = async (newUser: ISignUp): Promise<IAction> => {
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

    if (!token) {
      await pendingActivation.create(email);
      return { ok: true, code: "activation_required" };
    }

    await session.criar(token);

    return { ok: true };
  } catch (error) {
    return toFailure(error);
  }
};

export const activateAccountAction = async (code: string): Promise<IAction> => {
  const parsed = activateSchema.safeParse({ code });
  if (!parsed.success) return toValidationFailure(parsed.error.issues[0].message);

  try {
    const pending = await pendingActivation.read();
    if (!pending) return ACTIVATION_EXPIRED;

    const token = await authFacade.activateAccount({
      email: pending.email,
      token: parsed.data.code,
    });
    await session.criar(token);
    await pendingActivation.clear();

    return { ok: true };
  } catch (error) {
    return toFailure(error);
  }
};

export const resendCodeAction = async (): Promise<IAction> => {
  try {
    const pending = await pendingActivation.read();
    if (!pending) return ACTIVATION_EXPIRED;

    await authFacade.resendCode(pending.email);
    await pendingActivation.create(pending.email);

    return { ok: true };
  } catch (error) {
    return toFailure(error);
  }
};

export const signOutAction = async (): Promise<IAction> => {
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

const ACTIVATION_EXPIRED: IAction = {
  ok: false,
  code: "activation_expired",
  message: "Entre com seu e-mail e senha para receber outro código.",
};
