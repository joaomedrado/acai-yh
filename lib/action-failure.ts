import type { IAction } from "@/interface/action/server/IAction";
import { ApiError } from "@/lib/api-error";

export const toValidationFailure = (message: string): IAction => ({
  ok: false,
  code: "validation_error",
  message,
});

export const toFailure = (error: unknown): IAction => {
  if (error instanceof ApiError) {
    return { ok: false, code: error.code, message: error.message };
  }

  return {
    ok: false,
    code: "unexpected_error",
    message: "Erro inesperado. Tente novamente.",
  };
};
