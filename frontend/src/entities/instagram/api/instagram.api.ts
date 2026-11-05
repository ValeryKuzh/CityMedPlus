import { $api } from '@/shared/api';
import { ENV } from '@/shared/config';
import type { IInstagramPost } from '../model/instagram-post';

export const instagramApi = {
    /**
     * Последние посты профиля. Токен Instagram хранится только на бэкенде — фронтенд ходит к нашему API.
     * В демо-режиме постов нет: компонент покажет запасные картинки.
     */
    async getLatestPosts(limit: number): Promise<IInstagramPost[]> {
        if (ENV.USE_MOCKS) {
            return [];
        }

        const response = await $api.get<IInstagramPost[]>('/socials/instagram/latest', { params: { limit } });
        return response.data;
    },
};
