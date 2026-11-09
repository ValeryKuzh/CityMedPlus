import { ENV } from '@/shared/config';
import { createAuthorizedClient } from '@/admin/entities/session';
import type { IManagedUser } from '../model/managed-user';
import type { IUserFormValues } from '../model/user-form-values';

const client = createAuthorizedClient(ENV.IDENTITY_URL);

/** Учётные записи сотрудников в Identity API (только для администратора). */
export const usersAdminApi = {
    async getAll(): Promise<IManagedUser[]> {
        const response = await client.get<IManagedUser[]>('/users');
        return response.data;
    },

    async create(values: IUserFormValues): Promise<IManagedUser> {
        const response = await client.post<IManagedUser>('/users', {
            email: values.email.trim(),
            fullName: values.fullName.trim(),
            role: values.role,
            password: values.password,
        });
        return response.data;
    },

    async update(id: string, values: IUserFormValues): Promise<IManagedUser> {
        const response = await client.put<IManagedUser>(`/users/${id}`, {
            email: values.email.trim(),
            fullName: values.fullName.trim(),
            role: values.role,
            isActive: values.isActive,
        });
        return response.data;
    },

    /** Сервер отключает учётную запись и завершает все её сессии; данные сохраняются. */
    async deactivate(id: string): Promise<void> {
        await client.delete(`/users/${id}`);
    },
};
