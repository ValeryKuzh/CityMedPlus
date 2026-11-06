import { authApi } from '../api/auth.api';
import { sessionStore } from '../model/session-store';

export async function logout(): Promise<void> {
    const session = sessionStore.get();
    sessionStore.set(null);
    if (session) {
        await authApi.logout(session.refreshToken);
    }
}
