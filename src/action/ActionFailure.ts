import type { IAction } from "@/application/interface/IAction";
import { AppError } from "@/domain/error/AppError";

export const toFailure = (error: unknown): IAction => {
  if (error instanceof AppError) {
    return { ok: false, code: error.code, message: error.message };
  }

  return {
    ok: false,
    code: "unexpected_error",
    message: "Erro inesperado. Tente novamente.",
  };
};
