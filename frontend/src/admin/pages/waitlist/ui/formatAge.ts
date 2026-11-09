import { formatDayMonth } from '@/shared/lib';

const HOUR = 60;
const DAY = 24 * HOUR;

export const ageMinutes = (createdAt: string): number => Math.max(0, Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000));

export function formatAge(createdAt: string): string {
    const minutes = ageMinutes(createdAt);
    if (minutes < 2) return 'получена только что';
    if (minutes < HOUR) return `получена ${minutes} мин назад`;
    if (minutes < DAY) return `получена ${Math.floor(minutes / HOUR)} ч назад`;
    if (minutes < 7 * DAY) return `получена ${Math.floor(minutes / DAY)} дн. назад`;
    return `получена ${formatDayMonth(createdAt.slice(0, 10))}`;
}
