import type { AdminRole } from '@/admin/entities/session';

/** UserResponse из Identity API. */
export interface IManagedUser {
    id: string;
    email: string;
    fullName: string;
    role: AdminRole;
    isActive: boolean;
    lockoutEndUtc?: string | null;
    createdAtUtc: string;
    lastLoginAtUtc?: string | null;
}
