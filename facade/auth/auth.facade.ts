import { IActivation } from "@/interface/auth/server/IActivation";
import { ISignIn } from "@/interface/auth/server/ISignIn";
import { ISignUp } from "@/interface/auth/server/ISignUp";
import { ISignUpData } from "@/interface/auth/server/ISignUpData";
import { IToken } from "@/interface/auth/server/IToken";
import { ApiError } from "@/lib/api-error";
import { authService, type AuthService } from "@/service/auth.service";

export class AuthFacade {

    constructor(private readonly authService: AuthService) { }

    public signIn = async (credentials: ISignIn): Promise<IToken> => {
        try {
            const response = await this.authService.postSignIn(credentials);

            if (response.status === 400 || response.status === 401) {
                const body: { error_code?: string } | null = await response.json().catch(() => null);

                // O Supabase só devolve este código quando a senha está certa.
                if (body?.error_code === "email_not_confirmed") {
                    throw new ApiError(
                        response.status,
                        "email_not_confirmed",
                        "Digite o código que enviamos para o seu e-mail.",
                    );
                }
                throw new ApiError(
                    response.status,
                    "invalid_credentials",
                    "E-mail ou senha incorretos.",
                );
            }
            if (response.status === 429) {
                throw new ApiError(
                    429,
                    "too_many_requests",
                    "Muitas tentativas. Tente novamente em instantes.",
                );
            }
            if (!response.ok) {
                throw new ApiError(
                    response.status,
                    "http_error",
                    `O servidor de autenticação respondeu com erro ${response.status}.`,
                );
            }

            return await response.json();

        } catch (error) {
            if (error instanceof ApiError) throw error;
            if (error instanceof SyntaxError) {
                throw new ApiError(0, "invalid_body", "O servidor enviou uma resposta inválida.");
            }
            throw new ApiError(0, "network_error", "Não foi possível conectar ao servidor.");
        }
    }

    // null: a conta foi criada e espera o código do e-mail.
    public signUp = async (newUser: ISignUp): Promise<IToken | null> => {
        try {
            const response = await this.authService.postSignUp(newUser);

            if (response.status === 422) {
                const body: { error_code?: string } | null = await response.json();

                switch (body?.error_code) {
                    case "user_already_exists":
                        throw new ApiError(
                            422,
                            "user_already_exists",
                            "Este e-mail já está cadastrado.",
                        );
                    case "weak_password":
                        throw new ApiError(
                            422,
                            "weak_password",
                            "A senha não atende aos requisitos de segurança.",
                        );
                    case "email_address_invalid":
                        throw new ApiError(
                            422,
                            "invalid_email",
                            "Informe um e-mail válido.",
                        );
                    case "signup_disabled":
                        throw new ApiError(
                            422,
                            "signup_disabled",
                            "O cadastro está desativado no momento.",
                        );
                    default:
                        throw new ApiError(
                            422,
                            "invalid_data",
                            "Verifique os dados informados e tente novamente.",
                        );
                }
            }
            if (response.status === 400) {
                const body: { error_code?: string } | null = await response.json().catch(() => null);

                if (body?.error_code === "email_address_not_authorized") {
                    throw new ApiError(
                        400,
                        "email_not_sent",
                        "Não foi possível enviar o código para este e-mail.",
                    );
                }
                throw new ApiError(
                    400,
                    "invalid_data",
                    "Verifique os dados informados e tente novamente.",
                );
            }
            if (response.status === 429) {
                throw new ApiError(
                    429,
                    "too_many_requests",
                    "Muitas tentativas. Tente novamente em instantes.",
                );
            }
            if (!response.ok) {
                throw new ApiError(
                    response.status,
                    "http_error",
                    `O servidor de autenticação respondeu com erro ${response.status}.`,
                );
            }

            const data: ISignUpData = await response.json();

            // Confirmação de e-mail desligada: o Supabase já devolve a sessão.
            if (data.access_token) return data as IToken;

            // Com a confirmação ligada, e-mail já cadastrado vem com status 200 e sem identidades.
            if (data.identities?.length === 0) {
                throw new ApiError(
                    422,
                    "user_already_exists",
                    "Este e-mail já está cadastrado.",
                );
            }

            return null;

        } catch (error) {
            if (error instanceof ApiError) throw error;
            if (error instanceof SyntaxError) {
                throw new ApiError(0, "invalid_body", "O servidor enviou uma resposta inválida.");
            }
            throw new ApiError(0, "network_error", "Não foi possível conectar ao servidor.");
        }
    }

    public activateAccount = async (activation: IActivation): Promise<IToken> => {
        try {
            const response = await this.authService.postVerifyCode(activation);

            // O Supabase usa 403 para código errado e para código vencido.
            if ([400, 403, 422].includes(response.status)) {
                throw new ApiError(
                    response.status,
                    "invalid_code",
                    "Confira os números ou peça outro código.",
                );
            }
            if (response.status === 429) {
                throw new ApiError(
                    429,
                    "too_many_requests",
                    "Muitas tentativas. Tente novamente em instantes.",
                );
            }
            if (!response.ok) {
                throw new ApiError(
                    response.status,
                    "http_error",
                    `O servidor de autenticação respondeu com erro ${response.status}.`,
                );
            }

            return await response.json();

        } catch (error) {
            if (error instanceof ApiError) throw error;
            if (error instanceof SyntaxError) {
                throw new ApiError(0, "invalid_body", "O servidor enviou uma resposta inválida.");
            }
            throw new ApiError(0, "network_error", "Não foi possível conectar ao servidor.");
        }
    }

    public resendCode = async (email: string): Promise<void> => {
        try {
            const response = await this.authService.postResendCode(email);

            if (response.status === 429) {
                throw new ApiError(
                    429,
                    "too_many_requests",
                    "Muitas tentativas. Tente novamente em instantes.",
                );
            }
            if (!response.ok) {
                throw new ApiError(
                    response.status,
                    "http_error",
                    `O servidor de autenticação respondeu com erro ${response.status}.`,
                );
            }

        } catch (error) {
            if (error instanceof ApiError) throw error;
            throw new ApiError(0, "network_error", "Não foi possível conectar ao servidor.");
        }
    }

    public signOut = async (accessToken: string): Promise<void> => {
    try {
        const response = await this.authService.postSignOut(accessToken);

        // 401: o token já não vale, então a sessão já está encerrada no Supabase.
        if (response.status === 401) return;

        if (response.status === 429) {
            throw new ApiError(
                429,
                "too_many_requests",
                "Muitas tentativas. Tente novamente em instantes.",
            );
        }
        if (!response.ok) {
            throw new ApiError(
                response.status,
                "http_error",
                `O servidor de autenticação respondeu com erro ${response.status}.`,
            );
        }

    } catch (error) {
        if (error instanceof ApiError) throw error;
        throw new ApiError(0, "network_error", "Não foi possível conectar ao servidor.");
    }
}

    public refreshToken = async (token: string): Promise<IToken> => {
        try {
            const response = await this.authService.postRefreshToken(token);
            if (response.status === 400 || response.status === 401) {
                throw new ApiError(
                    response.status,
                    "session_expired",
                    "Sua sessão expirou. Entre novamente.",
                );
            }
            if (response.status === 429) {
                throw new ApiError(
                    429,
                    "too_many_requests",
                    "Muitas tentativas. Tente novamente em instantes.",
                );
            }
            if (!response.ok) {
                throw new ApiError(
                    response.status,
                    "http_error",
                    `O servidor de autenticação respondeu com erro ${response.status}.`,
                );
            }

            return await response.json();
        } catch (error) {
            if (error instanceof ApiError) throw error;
            if (error instanceof SyntaxError) {
                throw new ApiError(0, "invalid_body", "O servidor enviou uma resposta inválida.");
            }
            throw new ApiError(0, "network_error", "Não foi possível conectar ao servidor.");
        }
    }

}

export const authFacade = new AuthFacade(authService);
