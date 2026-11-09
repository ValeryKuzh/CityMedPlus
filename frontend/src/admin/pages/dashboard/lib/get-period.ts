import { addDays, clinicToday } from '@/shared/lib';
import type { PeriodDays } from '../model/period-days';

/** Последние N дней включая сегодня по времени клиники. */
export function getPeriod(days: PeriodDays): { from: string; to: string } {
    const to = clinicToday();
    return { from: addDays(to, -(days - 1)), to };
}
