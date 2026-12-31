import { z } from "zod";

export const signUpSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, "Informe seu nome completo.")
      .max(120, "O nome deve ter até 120 caracteres."),
    email: z
      .string()
      .trim()
      .min(1, "Informe seu e-mail.")
      .regex(/^[A-Za-z0-9@.]*$/, "O e-mail só pode ter letras, números, @ e ponto.")
      .email("Informe um e-mail válido."),
    password: z
      .string()
      .min(1, "Informe sua senha.")
      .regex(/^\d*$/, "A senha deve conter apenas números.")
      .length(6, "A senha deve ter 6 dígitos."),
    confirmPassword: z.string().min(1, "Confirme sua senha."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não conferem.",
    path: ["confirmPassword"],
  });

export type SignUpForm = z.infer<typeof signUpSchema>;