// Em caso de falha, `code` e `message` vêm do AppError lançado no caminho.
export interface IAction {
  ok: boolean;
  code?: string;
  message?: string;
}
