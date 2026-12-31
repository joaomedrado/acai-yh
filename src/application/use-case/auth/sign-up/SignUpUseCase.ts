import type { IActivationStorage } from "@/application/use-case/auth/interface/IActivationStorage";
import type { IAuthFacade } from "@/application/use-case/auth/interface/IAuthFacade";
import type { ISessionStorage } from "@/application/use-case/auth/interface/ISessionStorage";
import type { SignUpEntity } from "@/domain/auth/SignUpEntity";
import { ActivationEntity } from "@/domain/auth/ActivationEntity";

export class SignUpUseCase {

    constructor(
        private readonly authFacade: IAuthFacade,
        private readonly sessionStorage: ISessionStorage,
        private readonly activationStorage: IActivationStorage,
    ) { }

    // true: a conta foi criada e espera o código do e-mail.
    public signUp = async (newUser: SignUpEntity): Promise<boolean> => {
        const session = await this.authFacade.signUp(newUser);

        if (!session) {
            await this.activationStorage.create(ActivationEntity.criar(newUser.email));
            return true;
        }

        await this.sessionStorage.criar(session);
        return false;
    }

}
