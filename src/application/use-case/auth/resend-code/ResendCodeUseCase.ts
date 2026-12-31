import type { IActivationStorage } from "@/application/use-case/auth/interface/IActivationStorage";
import type { IAuthFacade } from "@/application/use-case/auth/interface/IAuthFacade";
import { ActivationEntity } from "@/domain/auth/ActivationEntity";

export class ResendCodeUseCase {

    constructor(
        private readonly authFacade: IAuthFacade,
        private readonly activationStorage: IActivationStorage,
    ) { }

    public resendCode = async (): Promise<void> => {
        const pending = ActivationEntity.exigir(await this.activationStorage.read());

        await this.authFacade.resendCode(pending.email);
        pending.sentAt = Math.floor(Date.now() / 1000);
        await this.activationStorage.create(pending);
    }

}
