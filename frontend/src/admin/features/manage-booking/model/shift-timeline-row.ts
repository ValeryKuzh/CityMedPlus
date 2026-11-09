import type { IAppointment } from './appointment';

/** Строка шкалы смены: запись пациента, свободное окно или время, которое уже прошло. */
export type ShiftTimelineRow =
    | { kind: 'appointment'; appointment: IAppointment }
    | { kind: 'free'; startAt: string; endAt: string; minutes: number }
    | { kind: 'past'; startAt: string; endAt: string; minutes: number };
