import axios from 'axios';
import { ENV } from '@/shared/config';
import type { IAuthSession } from '../model/auth-session';

// Отдельный клиент без перехватчиков: вход и обновление токена не должны зацикливаться на 401
const identity = axios.create({
    baseURL: ENV.IDENTITY_URL,
    timeout: ENV.TIMEOUT,
    headers: { 'Content-Type': 'application/json' },
});

export const authApi = {
    async login(email: string, password: string): Promise<IAuthSession> {
        const response = await identity.post<IAuthSession>('/auth/login', { email, password });
        return response.data;
    },

    async refresh(refreshToken: string): Promise<IAuthSession> {
        const response = await identity.post<IAuthSession>('/auth/refresh', { refreshToken });
        return response.data;
    },

    /** Отзывает refresh-токен на сервере; ошибки не важны — локально сессия всё равно удаляется. */
    async logout(refreshToken: string): Promise<void> {
        await identity.post('/auth/logout', { refreshToken }).catch(() => undefined);
    },
};
