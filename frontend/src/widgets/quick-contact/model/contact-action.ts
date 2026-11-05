import type { BrandName } from '@/shared/ui/brand-icon';
import type { IconName } from '@/shared/ui/icon';

/** Пункт плавающей кнопки «Связаться»: либо контурная иконка, либо логотип соцсети. */
export interface IContactAction {
    key: string;
    label: string;
    href: string;
    icon?: IconName;
    brand?: BrandName;
    external: boolean;
}
