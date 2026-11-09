import { addDays, startOfWeek } from '@/shared/lib';

/** Первое число месяца, в который попадает дата: «2026-11-01». */
export const monthStart = (isoDate: string): string => `${isoDate.slice(0, 8)}01`;

export const previousMonth = (month: string): string => monthStart(addDays(month, -1));

export const nextMonth = (month: string): string => monthStart(addDays(month, 31));

const monthNameFormat = new Intl.DateTimeFormat('ru-RU', { month: 'long', timeZone: 'UTC' });

/** «ноябрь 2026» */
export const formatMonthYear = (month: string): string =>
    `${monthNameFormat.format(new Date(`${month}T12:00:00Z`))} ${month.slice(0, 4)}`;

/** Недели месяца Пн-Вс: даты соседних месяцев заменены на null, чтобы сетка не путала месяцы. */
export function buildMonthGrid(month: string): (string | null)[][] {
    const weeks: (string | null)[][] = [];
    for (let weekStart = startOfWeek(month); monthStart(weekStart) <= month; weekStart = addDays(weekStart, 7)) {
        const week = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
        const inMonth = week.map((date) => (monthStart(date) === month ? date : null));
        if (inMonth.some(Boolean)) weeks.push(inMonth);
    }
    return weeks;
}
