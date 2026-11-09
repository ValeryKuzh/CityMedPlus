export type PeriodDays = 7 | 30 | 90;

export const PERIOD_OPTIONS: { days: PeriodDays; label: string }[] = [
    { days: 7, label: '7 дней' },
    { days: 30, label: '30 дней' },
    { days: 90, label: '90 дней' },
];

export const DEFAULT_PERIOD: PeriodDays = 30;
