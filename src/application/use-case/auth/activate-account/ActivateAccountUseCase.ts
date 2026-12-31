import type { IActivationStorage } from "@/application/use-case/auth/interface/IActivationStorage";
import type { IAuthFacade } from "@/application/use-case/auth/interface/IAuthFacade";
import type { ISessionStorage } from "@/application/use-case/auth/interface/ISessionStorage";
import { ActivationEntity } from "@/domain/auth/ActivationEntity";

export class ActivateAccountUseCase {

    constructor(
        private readonly authFacade: IAuthFacade,
        private readonly sessionStorage: ISessionStorage,
        private readonly activationStorage: IActivationStorage,
    ) { }

    public activateAccount = async (code: string): Promise<void> => {
        const pending = ActivationEntity.exigir(await this.activationStorage.read());

        const session = await this.authFacade.activateAccount(pending.email, pending.validarCodigo(code));
        await this.sessionStorage.criar(session);
        await this.activationStorage.clear();
    }

}
