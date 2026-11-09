import axios from 'axios';
import { DEFAULT_ABOUT_PAGE, DEFAULT_INSURANCE_PAGE, ENV, type AboutPage, type InsurancePage } from '@/shared/config';

const client = axios.create({ baseURL: ENV.CONTENT_URL, timeout: ENV.TIMEOUT });

/** Страницы «О центре» и «ДМС» из Content API; в демо-режиме остаются тексты из кода. */
export const infoPageApi = {
    async getAbout(): Promise<AboutPage> {
        if (ENV.USE_MOCKS) return DEFAULT_ABOUT_PAGE;
        const response = await client.get<AboutPage>('/pages/about');
        return response.data;
    },

    async getInsurance(): Promise<InsurancePage> {
        if (ENV.USE_MOCKS) return DEFAULT_INSURANCE_PAGE;
        const response = await client.get<InsurancePage>('/pages/insurance');
        return response.data;
    },
};
