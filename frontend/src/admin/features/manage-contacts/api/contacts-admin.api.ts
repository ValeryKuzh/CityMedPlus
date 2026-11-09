import { ENV, type ClinicInfo } from '@/shared/config';
import { createAuthorizedClient } from '@/admin/entities/session';

const client = createAuthorizedClient(ENV.CONTENT_URL);

/** Контакты клиники в Content API под авторизацией администратора. */
export const contactsAdminApi = {
    async get(): Promise<ClinicInfo> {
        const response = await client.get<ClinicInfo>('/contacts');
        return response.data;
    },

    async save(contacts: ClinicInfo): Promise<void> {
        await client.put('/contacts', contacts);
    },
};
