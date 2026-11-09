import type { AdminRole } from '@/admin/entities/session';

export interface IUserFormValues {
    email: string;
    fullName: string;
    role: AdminRole;
    password: string;
    isActive: boolean;
}
