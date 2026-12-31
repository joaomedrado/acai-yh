export class SessionEntity {

  private static RENEW_MARGIN_SECONDS = 10 * 60;

  private readonly _accessToken: string;
  private readonly _refreshToken: string;
  private readonly _expiresAt: number;
  private readonly _userId: string;

  constructor(accessToken: string, refreshToken: string, expiresAt: number, userId: string) {
    this._accessToken = accessToken;
    this._refreshToken = refreshToken;
    this._expiresAt = expiresAt;
    this._userId = userId;
  }

  get accessToken(): string { return this._accessToken; }
  get refreshToken(): string { return this._refreshToken; }
  get expiresAt(): number { return this._expiresAt; }
  get userId(): string { return this._userId; }

  precisaRenovar = (): boolean =>
    this._expiresAt - Math.floor(Date.now() / 1000) < SessionEntity.RENEW_MARGIN_SECONDS;
}
