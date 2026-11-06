import type { IAuthSession } from './auth-session';

const STORAGE_KEY = 'citymedplus.admin.session';

type Listener = () => void;

function readStoredSession(): IAuthSession | null {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;

        const session = JSON.parse(raw) as IAuthSession;
        // Просроченный refresh-токен — сессии нет, нужен повторный вход
        return new Date(session.refreshTokenExpiresAtUtc).getTime() > Date.now() ? session : null;
    } catch {
        return null;
    }
}

let current: IAuthSession | null = readStoredSession();
const listeners = new Set<Listener>();

/**
 * Сессия админки. Хранится в localStorage, чтобы вход переживал перезагрузку вкладки:
 * refresh-токен Identity отдаёт в теле ответа, а не в httpOnly-cookie.
 */
export const sessionStore = {
    get(): IAuthSession | null {
        return current;
    },

    set(session: IAuthSession | null) {
        current = session;
        try {
            if (session) {
                window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
            } else {
                window.localStorage.removeItem(STORAGE_KEY);
            }
        } catch {
            // Хранилище недоступно (приватный режим) — сессия живёт до закрытия вкладки
        }
        listeners.forEach((listener) => listener());
    },

    subscribe(listener: Listener): () => void {
        listeners.add(listener);
        return () => listeners.delete(listener);
    },
};
