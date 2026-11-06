import { useSyncExternalStore } from 'react';
import { sessionStore } from '../model/session-store';

/** Текущая сессия админки; компонент перерисуется при входе, выходе и обновлении токена. */
export function useSession() {
    return useSyncExternalStore(sessionStore.subscribe, sessionStore.get);
}
