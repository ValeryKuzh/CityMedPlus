import { authApi } from '../api/auth.api';
import { sessionStore } from '../model/session-store';

let inFlight: Promise<string | null> | null = null;

/**
 * Обновляет access-токен по refresh-токену и возвращает новый (или null, если сессия кончилась).
 * Параллельные запросы, получившие 401, ждут одно и то же обновление — refresh-токен одноразовый.
 */
export function refreshSession(): Promise<string | null> {
    if (inFlight) return inFlight;

    const session = sessionStore.get();
    if (!session) return Promise.resolve(null);

    inFlight = authApi
        .refresh(session.refreshToken)
        .then((next) => {
            sessionStore.set(next);
            return next.accessToken;
        })
        .catch(() => {
            sessionStore.set(null);
            return null;
        })
        .finally(() => {
            inFlight = null;
        });

    return inFlight;
}
