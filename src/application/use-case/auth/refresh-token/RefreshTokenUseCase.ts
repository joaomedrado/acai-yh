import type { IAuthFacade } from "@/application/use-case/auth/interface/IAuthFacade";
import type { SessionEntity } from "@/domain/auth/SessionEntity";

export class RefreshTokenUseCase {

    constructor(private readonly authFacade: IAuthFacade) { }

    public refreshToken = (session: SessionEntity): Promise<SessionEntity> =>
        this.authFacade.refreshToken(session.refreshToken);

}
