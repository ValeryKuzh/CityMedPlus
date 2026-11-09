import { ENV, type AboutPage, type InsurancePage } from '@/shared/config';
import { createAuthorizedClient } from '@/admin/entities/session';

const client = createAuthorizedClient(ENV.CONTENT_URL);

/** Страницы «О центре» и «ДМС» в Content API под авторизацией администратора. */
export const pagesAdminApi = {
    async getAbout(): Promise<AboutPage> {
        const response = await client.get<AboutPage>('/pages/about');
        return response.data;
    },

    async saveAbout(page: AboutPage): Promise<void> {
        await client.put('/pages/about', page);
    },

    async getInsurance(): Promise<InsurancePage> {
        const response = await client.get<InsurancePage>('/pages/insurance');
        return response.data;
    },

    async saveInsurance(page: InsurancePage): Promise<void> {
        await client.put('/pages/insurance', page);
    },
};
