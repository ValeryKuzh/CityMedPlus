import type { IconName } from '@/shared/ui/icon';

/** Раздел сайта: используется в шапке, на борде главной, в подвале и на страницах-заглушках. */
export interface SiteSection {
    id: string;
    path: string;
    title: string;
    description: string;
    icon: IconName;
}
