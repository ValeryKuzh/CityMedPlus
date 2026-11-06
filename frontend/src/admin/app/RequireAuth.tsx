import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ADMIN_PANEL_ROLES, useSession } from '@/admin/entities/session';

interface IRequireAuthProps {
    children: React.ReactNode;
}

/**
 * Пускает дальше только вошедших менеджеров и администраторов, остальных — на вход.
 * Это удобство интерфейса; настоящая проверка прав — на бэкенде (политика ContentManagement).
 */
export const RequireAuth: React.FC<IRequireAuthProps> = ({ children }) => {
    const session = useSession();
    const location = useLocation();

    if (!session || !ADMIN_PANEL_ROLES.includes(session.user.role)) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }

    return <>{children}</>;
};
