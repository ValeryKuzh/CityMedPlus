import { datePart, minutesOfDay } from '@/shared/lib';
import type { IAppointment } from '../model/appointment';
import type { IShift } from '../model/shift';
import type { ShiftTimelineRow } from '../model/shift-timeline-row';

const toIso = (day: string, minutes: number) =>
    `${day}T${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}:00`;

/**
 * Записи смены по времени, между ними — свободные окна; свободное время до now помечено как прошедшее.
 * Отменённые и чужие записи отбрасываются.
 */
export function buildShiftTimeline(shift: IShift, appointments: IAppointment[], now: string): ShiftTimelineRow[] {
    const day = datePart(shift.startAt);
    const shiftEnd = minutesOfDay(shift.endAt);
    const inShift = appointments
        .filter((item) => item.status !== 'Cancelled' && item.startAt >= shift.startAt && item.endAt <= shift.endAt)
        .sort((a, b) => a.startAt.localeCompare(b.startAt));

    const rows: ShiftTimelineRow[] = [];
    let cursor = minutesOfDay(shift.startAt);
    // Граница «сейчас» внутри дня смены: до неё свободное время уже не занять
    const passed = datePart(now) > day ? 24 * 60 : datePart(now) < day ? 0 : minutesOfDay(now);
    const pushFree = (to: number) => {
        if (to <= cursor) return;
        const pastEnd = Math.min(to, Math.max(cursor, passed));
        if (pastEnd > cursor) rows.push({ kind: 'past', startAt: toIso(day, cursor), endAt: toIso(day, pastEnd), minutes: pastEnd - cursor });
        if (to > pastEnd) rows.push({ kind: 'free', startAt: toIso(day, pastEnd), endAt: toIso(day, to), minutes: to - pastEnd });
    };

    for (const item of inShift) {
        pushFree(minutesOfDay(item.startAt));
        rows.push({ kind: 'appointment', appointment: item });
        cursor = Math.max(cursor, minutesOfDay(item.endAt));
    }
    pushFree(shiftEnd);
    return rows;
}
