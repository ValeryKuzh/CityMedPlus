/** Роль пользователя Identity (UserRole в Identity.Contracts, сериализуется строкой). */
export type AdminRole = 'Administrator' | 'Manager';

/** Роли, которым открыта админка (политика ContentManagement на бэкенде). */
export const ADMIN_PANEL_ROLES: readonly AdminRole[] = ['Administrator', 'Manager'];

export const ROLE_LABEL: Record<AdminRole, string> = {
    Administrator: 'Администратор',
    Manager: 'Менеджер',
};
