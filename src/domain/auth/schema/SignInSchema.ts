import { z } from "zod";

export const signInSchema = z.object({
  email: z.string().trim().min(1, "Informe seu e-mail."),
  password: z
    .string()
    .min(1, "Informe sua senha.")
    .regex(/^\d*$/, "A senha deve conter apenas números.")
    .length(6, "A senha deve ter 6 dígitos."),
});

export type SignInForm = z.infer<typeof signInSchema>;
