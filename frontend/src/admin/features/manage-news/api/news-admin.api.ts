import { ENV } from '@/shared/config';
import { createAuthorizedClient } from '@/admin/entities/session';
import type { INewsDetails } from '../model/news-details';
import type { INewsListItem } from '../model/news-list-item';
import type { INewsRequest } from '../model/news-request';
import type { NewsStatusFilter } from '../model/news-status-filter';

const client = createAuthorizedClient(ENV.CONTENT_URL);

/** Новости в Content API под авторизацией администратора. */
export const newsAdminApi = {
    async getAll(status: NewsStatusFilter = 'all'): Promise<INewsListItem[]> {
        const response = await client.get<INewsListItem[]>('/news/manage', { params: { status } });
        return response.data;
    },

    async getById(id: number): Promise<INewsDetails> {
        const response = await client.get<INewsDetails>(`/news/manage/${id}`);
        return response.data;
    },

    async create(request: INewsRequest): Promise<{ id: number }> {
        const response = await client.post<{ id: number }>('/news', request);
        return response.data;
    },

    async update(id: number, request: INewsRequest): Promise<void> {
        await client.put(`/news/${id}`, request);
    },

    async remove(id: number): Promise<void> {
        await client.delete(`/news/${id}`);
    },

    /** Загружает обложку; прежняя удаляется на сервере. */
    async uploadCover(id: number, file: File): Promise<{ coverUrl: string }> {
        const form = new FormData();
        form.append('file', file);
        // Content-Type с границей multipart браузер выставит сам
        const response = await client.post<{ coverUrl: string }>(`/news/${id}/cover`, form, { headers: { 'Content-Type': undefined } });
        return response.data;
    },

    async deleteCover(id: number): Promise<void> {
        await client.delete(`/news/${id}/cover`);
    },
};
