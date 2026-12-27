// Em caso de falha, `code` e `message` vêm do ApiError lançado pela facade.
export interface IAction {
  ok: boolean;
  code?: string;
  message?: string;
}
