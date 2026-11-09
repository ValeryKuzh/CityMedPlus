import { addDays, startOfWeek } from '@/shared/lib';

export interface IDateRange {
    from: string;
    to: string;
}

export interface IRangePreset {
    id: string;
    label: string;
    resolve: (today: string) => IDateRange;
}

export const RANGE_PRESETS: IRangePreset[] = [
    { id: 'this-week', label: 'Эта неделя', resolve: (today) => ({ from: today, to: addDays(startOfWeek(today), 6) }) },
    { id: 'two-weeks', label: 'Ближайшие 2 недели', resolve: (today) => ({ from: today, to: addDays(today, 14) }) },
    {
        id: 'next-week',
        label: 'Следующая неделя',
        resolve: (today) => ({ from: addDays(startOfWeek(today), 7), to: addDays(startOfWeek(today), 13) }),
    },
    { id: 'month', label: 'Месяц', resolve: (today) => ({ from: today, to: addDays(today, 30) }) },
];

export function clampRange(range: IDateRange, min: string, max: string): IDateRange {
    return { from: range.from < min ? min : range.from, to: range.to > max ? max : range.to };
}
