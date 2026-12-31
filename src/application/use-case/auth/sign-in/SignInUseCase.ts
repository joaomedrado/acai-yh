import type { IActivationStorage } from "@/application/use-case/auth/interface/IActivationStorage";
import type { IAuthFacade } from "@/application/use-case/auth/interface/IAuthFacade";
import type { ISessionStorage } from "@/application/use-case/auth/interface/ISessionStorage";
import type { SignInEntity } from "@/domain/auth/SignInEntity";
import { ActivationEntity } from "@/domain/auth/ActivationEntity";
import { AppError } from "@/domain/error/AppError";

export class SignInUseCase {

    constructor(
        private readonly authFacade: IAuthFacade,
        private readonly sessionStorage: ISessionStorage,
        private readonly activationStorage: IActivationStorage,
    ) { }

    public signIn = async (credentials: SignInEntity): Promise<void> => {
        try {
            const session = await this.authFacade.signIn(credentials);
            await this.sessionStorage.criar(session);
        } catch (error) {
            if (error instanceof AppError && error.code === "email_not_confirmed") {
                await this.pedirAtivacao(credentials.email);
            }
            throw error;
        }
    }

    private pedirAtivacao = async (email: string): Promise<void> => {
        try {
            await this.authFacade.resendCode(email);
        } catch {
            // Se o reenvio falhar, a pessoa pede outro código na tela de ativação.
        }
        await this.activationStorage.create(ActivationEntity.criar(email));
    }

}
