import axios, { AxiosHeaders, type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { ENV } from '@/shared/config';
import { sessionStore } from '../model/session-store';
import { refreshSession } from './refresh-session';

interface IRetriableConfig extends InternalAxiosRequestConfig {
    _retried?: boolean;
}

/**
 * HTTP-клиент для API под авторизацией: подставляет access-токен, а на 401 один раз
 * обновляет его и повторяет запрос. Если обновить не удалось — сессия сбрасывается и админка покажет вход.
 */
export function createAuthorizedClient(baseURL: string) {
    const client = axios.create({
        baseURL,
        timeout: ENV.TIMEOUT,
        headers: { 'Content-Type': 'application/json' },
    });

    client.interceptors.request.use((config) => {
        const token = sessionStore.get()?.accessToken;
        if (token) {
            config.headers = AxiosHeaders.from(config.headers);
            config.headers.set('Authorization', `Bearer ${token}`);
        }
        return config;
    });

    client.interceptors.response.use(undefined, async (error: AxiosError) => {
        const config = error.config as IRetriableConfig | undefined;

        if (error.response?.status !== 401 || !config || config._retried) {
            throw error;
        }

        config._retried = true;
        const token = await refreshSession();
        if (!token) {
            throw error;
        }

        config.headers = AxiosHeaders.from(config.headers);
        config.headers.set('Authorization', `Bearer ${token}`);
        return client(config);
    });

    return client;
}
