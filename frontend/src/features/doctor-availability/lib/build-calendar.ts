import type { IDayAvailability } from '@/entities/booking';
import { startOfWeek } from '@/shared/lib';

const DAY_MS = 86400000;

/** Дни окна, выровненные по неделям Пн-Вс: пустые ячейки (null) до первого и после последнего дня. */
export function buildCalendar(days: IDayAvailability[]): (IDayAvailability | null)[][] {
    if (days.length === 0) return [];
    const first = days[0].date;
    const offset = Math.round((Date.parse(`${first}T12:00:00Z`) - Date.parse(`${startOfWeek(first)}T12:00:00Z`)) / DAY_MS);
    const cells: (IDayAvailability | null)[] = [...Array<null>(offset).fill(null), ...days];
    while (cells.length % 7 !== 0) cells.push(null);

    const weeks: (IDayAvailability | null)[][] = [];
    for (let index = 0; index < cells.length; index += 7) weeks.push(cells.slice(index, index + 7));
    return weeks;
}
