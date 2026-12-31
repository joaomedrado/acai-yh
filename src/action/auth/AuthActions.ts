"use server";

import { toFailure } from "@/action/ActionFailure";
import type { IAction } from "@/application/interface/IAction";
import { SignInEntity } from "@/domain/auth/SignInEntity";
import { SignUpEntity } from "@/domain/auth/SignUpEntity";
import type { SignInForm } from "@/domain/auth/schema/SignInSchema";
import type { SignUpForm } from "@/domain/auth/schema/SignUpSchema";
import {
  activateAccountUseCase,
  resendCodeUseCase,
  signInUseCase,
  signOutUseCase,
  signUpUseCase,
} from "@/infra/di/AuthDependencies";

// A action é um endpoint público: o navegador pode enviar qualquer coisa, sem passar pelo formulário.
// Por isso, os dados sempre passam pela validação de uma entidade do domain.

export const signInAction = async (dados: SignInForm): Promise<IAction> => {
  try {
    await signInUseCase.signIn(SignInEntity.validar(dados));
    return { ok: true };
  } catch (error) {
    return toFailure(error);
  }
};

export const signUpAction = async (dados: SignUpForm): Promise<IAction> => {
  try {
    const esperaAtivacao = await signUpUseCase.signUp(SignUpEntity.validar(dados));
    return esperaAtivacao ? { ok: true, code: "activation_required" } : { ok: true };
  } catch (error) {
    return toFailure(error);
  }
};

export const activateAccountAction = async (code: string): Promise<IAction> => {
  try {
    await activateAccountUseCase.activateAccount(code);
    return { ok: true };
  } catch (error) {
    return toFailure(error);
  }
};

export const resendCodeAction = async (): Promise<IAction> => {
  try {
    await resendCodeUseCase.resendCode();
    return { ok: true };
  } catch (error) {
    return toFailure(error);
  }
};

export const signOutAction = async (): Promise<IAction> => {
  try {
    await signOutUseCase.signOut();
    return { ok: true };
  } catch (error) {
    return toFailure(error);
  }
};
