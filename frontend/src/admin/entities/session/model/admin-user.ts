import type { AdminRole } from './admin-role';

/** UserResponse из Identity API. */
export interface IAdminUser {
    id: string;
    email: string;
    fullName: string;
    role: AdminRole;
    isActive: boolean;
    lastLoginAtUtc?: string | null;
}
