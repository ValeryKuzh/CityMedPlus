import type { IconName } from '@/shared/ui/icon';

/** Раздел в боковом меню админки; без path — «скоро», пункт неактивен. */
export interface AdminNavItem {
    title: string;
    icon: IconName;
    path?: string;
    /** Активен только на точном совпадении пути (главная) */
    end?: boolean;
    /** Виден только администратору (менеджеру раздел скрыт, а прямой адрес ведёт на главную) */
    adminOnly?: boolean;
}
