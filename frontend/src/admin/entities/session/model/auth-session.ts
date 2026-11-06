import type { IAdminUser } from './admin-user';

/** AuthTokensResponse из Identity API — то, что храним после входа. */
export interface IAuthSession {
    accessToken: string;
    accessTokenExpiresAtUtc: string;
    refreshToken: string;
    refreshTokenExpiresAtUtc: string;
    user: IAdminUser;
}
