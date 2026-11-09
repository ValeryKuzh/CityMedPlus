import axios from 'axios';
import { CLINIC, ENV, type ClinicInfo } from '@/shared/config';

const client = axios.create({ baseURL: ENV.CONTENT_URL, timeout: ENV.TIMEOUT });

/** Контакты клиники из Content API; без API (или в демо-режиме) остаются данные из кода. */
export const clinicApi = {
    async getContacts(): Promise<ClinicInfo> {
        if (ENV.USE_MOCKS) return CLINIC;
        const response = await client.get<ClinicInfo>('/contacts');
        return response.data;
    },
};
