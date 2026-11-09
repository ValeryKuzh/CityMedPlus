import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSession } from '@/admin/entities/session';

/**
 * Разделы настройки клиники открыты только администратору; менеджера возвращаем на главную.
 * Это удобство интерфейса; настоящая проверка прав — на бэкенде (политики ClinicSetup и UserManagement).
 */
export const RequireAdministrator: React.FC = () => {
    const session = useSession();

    if (session?.user.role !== 'Administrator') {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
};
