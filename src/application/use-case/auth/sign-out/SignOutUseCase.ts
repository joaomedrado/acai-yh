import type { IAuthFacade } from "@/application/use-case/auth/interface/IAuthFacade";
import type { ISessionStorage } from "@/application/use-case/auth/interface/ISessionStorage";

export class SignOutUseCase {

    constructor(
        private readonly authFacade: IAuthFacade,
        private readonly sessionStorage: ISessionStorage,
    ) { }

    public signOut = async (): Promise<void> => {
        const session = await this.sessionStorage.ler();

        if (session) {
            try {
                await this.authFacade.signOut(session.accessToken);
            } catch {
                // Falha ao revogar não impede o usuário de sair.
            }
        }

        await this.sessionStorage.apagar();
    }

}
