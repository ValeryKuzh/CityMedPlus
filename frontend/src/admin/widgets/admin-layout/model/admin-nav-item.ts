import type { IconName } from '@/shared/ui/icon';

/** Раздел в боковом меню админки; без path — «скоро», пункт неактивен. */
export interface AdminNavItem {
    title: string;
    icon: IconName;
    path?: string;
}
