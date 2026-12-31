export interface IToken {
    access_token: string;
    refresh_token: string;
    expires_at: number;
    user: { id: string };
}
