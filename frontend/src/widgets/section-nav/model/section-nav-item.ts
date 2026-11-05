import type { IconName } from '@/shared/ui/icon';

/** Пункт полосы разделов: id совпадает с id секции на странице. */
export interface SectionNavItem {
    id: string;
    title: string;
    icon: IconName;
}
