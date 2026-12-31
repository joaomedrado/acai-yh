import type { IAuthFacade } from "@/application/use-case/auth/interface/IAuthFacade";
import type { SignInEntity } from "@/domain/auth/SignInEntity";
import type { SignUpEntity } from "@/domain/auth/SignUpEntity";
import { SessionEntity } from "@/domain/auth/SessionEntity";
import { AppError } from "@/domain/error/AppError";
import { authService, type AuthService } from "@/infra/api/auth/AuthService";
import type { ISignUpData } from "@/infra/api/auth/interface/ISignUpData";
import type { IToken } from "@/infra/api/auth/interface/IToken";

export class AuthFacade implements IAuthFacade {

    constructor(private readonly authService: AuthService) { }

    public signIn = async (credentials: SignInEntity): Promise<SessionEntity> => {
        try {
            const response = await this.authService.postSignIn({
                email: credentials.email,
                password: credentials.password,
            });

            if (response.status === 400 || response.status === 401) {
                const body: { error_code?: string } | null = await response.json().catch(() => null);

                // O Supabase só devolve este código quando a senha está certa.
                if (body?.error_code === "email_not_confirmed") {
                    throw new AppError(
                        "email_not_confirmed",
                        "Digite o código que enviamos para o seu e-mail.",
                    );
                }
                throw new AppError(
                    "invalid_credentials",
                    "E-mail ou senha incorretos.",
                );
            }
            if (response.status === 429) {
                throw new AppError(
                    "too_many_requests",
                    "Muitas tentativas. Tente novamente em instantes.",
                );
            }
            if (!response.ok) {
                throw new AppError(
                    "http_error",
                    `O servidor de autenticação respondeu com erro ${response.status}.`,
                );
            }

            return this.toSession(await response.json());

        } catch (error) {
            if (error instanceof AppError) throw error;
            if (error instanceof SyntaxError) {
                throw new AppError("invalid_body", "O servidor enviou uma resposta inválida.");
            }
            throw new AppError("network_error", "Não foi possível conectar ao servidor.");
        }
    }

    // null: a conta foi criada e espera o código do e-mail.
    public signUp = async (newUser: SignUpEntity): Promise<SessionEntity | null> => {
        try {
            const response = await this.authService.postSignUp({
                email: newUser.email,
                password: newUser.password,
                data: { full_name: newUser.fullName },
            });

            if (response.status === 422) {
                const body: { error_code?: string } | null = await response.json();

                switch (body?.error_code) {
                    case "user_already_exists":
                        throw new AppError(
                            "user_already_exists",
                            "Este e-mail já está cadastrado.",
                        );
                    case "weak_password":
                        throw new AppError(
                            "weak_password",
                            "A senha não atende aos requisitos de segurança.",
                        );
                    case "email_address_invalid":
                        throw new AppError(
                            "invalid_email",
                            "Informe um e-mail válido.",
                        );
                    case "signup_disabled":
                        throw new AppError(
                            "signup_disabled",
                            "O cadastro está desativado no momento.",
                        );
                    default:
                        throw new AppError(
                            "invalid_data",
                            "Verifique os dados informados e tente novamente.",
                        );
                }
            }
            if (response.status === 400) {
                const body: { error_code?: string } | null = await response.json().catch(() => null);

                if (body?.error_code === "email_address_not_authorized") {
                    throw new AppError(
                        "email_not_sent",
                        "Não foi possível enviar o código para este e-mail.",
                    );
                }
                throw new AppError(
                    "invalid_data",
                    "Verifique os dados informados e tente novamente.",
                );
            }
            if (response.status === 429) {
                throw new AppError(
                    "too_many_requests",
                    "Muitas tentativas. Tente novamente em instantes.",
                );
            }
            if (!response.ok) {
                throw new AppError(
                    "http_error",
                    `O servidor de autenticação respondeu com erro ${response.status}.`,
                );
            }

            const data: ISignUpData = await response.json();

            // Confirmação de e-mail desligada: o Supabase já devolve a sessão.
            if (data.access_token) return this.toSession(data as IToken);

            // Com a confirmação ligada, e-mail já cadastrado vem com status 200 e sem identidades.
            if (data.identities?.length === 0) {
                throw new AppError(
                    "user_already_exists",
                    "Este e-mail já está cadastrado.",
                );
            }

            return null;

        } catch (error) {
            if (error instanceof AppError) throw error;
            if (error instanceof SyntaxError) {
                throw new AppError("invalid_body", "O servidor enviou uma resposta inválida.");
            }
            throw new AppError("network_error", "Não foi possível conectar ao servidor.");
        }
    }

    public activateAccount = async (email: string, code: string): Promise<SessionEntity> => {
        try {
            const response = await this.authService.postVerifyCode({ email, token: code });

            // O Supabase usa 403 para código errado e para código vencido.
            if ([400, 403, 422].includes(response.status)) {
                throw new AppError(
                    "invalid_code",
                    "Confira os números ou peça outro código.",
                );
            }
            if (response.status === 429) {
                throw new AppError(
                    "too_many_requests",
                    "Muitas tentativas. Tente novamente em instantes.",
                );
            }
            if (!response.ok) {
                throw new AppError(
                    "http_error",
                    `O servidor de autenticação respondeu com erro ${response.status}.`,
                );
            }

            return this.toSession(await response.json());

        } catch (error) {
            if (error instanceof AppError) throw error;
            if (error instanceof SyntaxError) {
                throw new AppError("invalid_body", "O servidor enviou uma resposta inválida.");
            }
            throw new AppError("network_error", "Não foi possível conectar ao servidor.");
        }
    }

    public resendCode = async (email: string): Promise<void> => {
        try {
            const response = await this.authService.postResendCode(email);

            if (response.status === 429) {
                throw new AppError(
                    "too_many_requests",
                    "Muitas tentativas. Tente novamente em instantes.",
                );
            }
            if (!response.ok) {
                throw new AppError(
                    "http_error",
                    `O servidor de autenticação respondeu com erro ${response.status}.`,
                );
            }

        } catch (error) {
            if (error instanceof AppError) throw error;
            throw new AppError("network_error", "Não foi possível conectar ao servidor.");
        }
    }

    public signOut = async (accessToken: string): Promise<void> => {
    try {
        const response = await this.authService.postSignOut(accessToken);

        // 401: o token já não vale, então a sessão já está encerrada no Supabase.
        if (response.status === 401) return;

        if (response.status === 429) {
            throw new AppError(
                "too_many_requests",
                "Muitas tentativas. Tente novamente em instantes.",
            );
        }
        if (!response.ok) {
            throw new AppError(
                "http_error",
                `O servidor de autenticação respondeu com erro ${response.status}.`,
            );
        }

    } catch (error) {
        if (error instanceof AppError) throw error;
        throw new AppError("network_error", "Não foi possível conectar ao servidor.");
    }
}

    public refreshToken = async (token: string): Promise<SessionEntity> => {
        try {
            const response = await this.authService.postRefreshToken(token);
            if (response.status === 400 || response.status === 401) {
                throw new AppError(
                    "session_expired",
                    "Sua sessão expirou. Entre novamente.",
                );
            }
            if (response.status === 429) {
                throw new AppError(
                    "too_many_requests",
                    "Muitas tentativas. Tente novamente em instantes.",
                );
            }
            if (!response.ok) {
                throw new AppError(
                    "http_error",
                    `O servidor de autenticação respondeu com erro ${response.status}.`,
                );
            }

            return this.toSession(await response.json());
        } catch (error) {
            if (error instanceof AppError) throw error;
            if (error instanceof SyntaxError) {
                throw new AppError("invalid_body", "O servidor enviou uma resposta inválida.");
            }
            throw new AppError("network_error", "Não foi possível conectar ao servidor.");
        }
    }

    // Formato do Supabase -> entidade do app.
    private toSession = (token: IToken): SessionEntity =>
        new SessionEntity(token.access_token, token.refresh_token, token.expires_at, token.user.id);

}

export const authFacade = new AuthFacade(authService);
