import axios from 'axios';
import { ENV } from '@/shared/config';
import type { INewsDetails } from '../model/news-details';
import type { INewsPage } from '../model/news-page';
import { MOCK_NEWS } from './news.mocks';

const client = axios.create({ baseURL: ENV.CONTENT_URL, timeout: ENV.TIMEOUT });

const delay = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

export const newsApi = {
    /** Опубликованные новости, сначала свежие. */
    async getNews(page: number, pageSize: number): Promise<INewsPage> {
        if (ENV.USE_MOCKS) {
            await delay(300);
            const start = (page - 1) * pageSize;
            return { items: MOCK_NEWS.slice(start, start + pageSize), total: MOCK_NEWS.length, page, pageSize };
        }
        const { data } = await client.get<INewsPage>('/news', { params: { page, pageSize } });
        return data;
    },

    /** Новость целиком; для неизвестного номера API отвечает 404. */
    async getById(id: number): Promise<INewsDetails> {
        if (ENV.USE_MOCKS) {
            await delay(300);
            const article = MOCK_NEWS.find((item) => item.id === id);
            if (!article) return Promise.reject({ status: 404 });
            return article;
        }
        const { data } = await client.get<INewsDetails>(`/news/${id}`);
        return data;
    },
};
