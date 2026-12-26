// Em caso de falha, `code` e `message` vêm do ApiError lançado pela facade.
export interface IActionResult {
  ok: boolean;
  code?: string;
  message?: string;
}
