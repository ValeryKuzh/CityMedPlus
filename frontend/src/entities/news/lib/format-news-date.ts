import { CLINIC_TIME_ZONE } from '@/shared/lib';

const format = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: CLINIC_TIME_ZONE });

/** «9 ноября 2026» по времени клиники. */
export const formatNewsDate = (publishedAt: string): string => format.format(new Date(publishedAt)).replace(/\s?г\.$/, '');
