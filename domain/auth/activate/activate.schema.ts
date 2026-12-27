import { z } from "zod";

export const activateSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Digite os 6 números do código."),
});
