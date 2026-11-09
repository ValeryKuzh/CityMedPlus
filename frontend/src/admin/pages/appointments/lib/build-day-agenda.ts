import { buildShiftTimeline, type IAppointment, type IShift } from '@/admin/features/manage-booking';
import type { IAgendaCard } from '../model/agenda-card';

const inside = (shift: IShift, item: IAppointment) => item.startAt >= shift.startAt && item.endAt <= shift.endAt;

/** Лист приёма на день: по карточке на каждого специалиста со сменой или записями. Порядок — по началу первой смены. */
export function buildDayAgenda(
    shifts: IShift[],
    appointments: IAppointment[],
    now: string,
    showCancelled: boolean,
    doctorName: (doctorId: number, fallback: string) => string,
): IAgendaCard[] {
    const ids = new Set([...shifts.map((shift) => shift.doctorId), ...appointments.map((item) => item.doctorId)]);

    const cards = [...ids].map((doctorId): IAgendaCard => {
        const ownShifts = shifts.filter((shift) => shift.doctorId === doctorId).sort((a, b) => a.startAt.localeCompare(b.startAt));
        const own = appointments.filter((item) => item.doctorId === doctorId).sort((a, b) => a.startAt.localeCompare(b.startAt));
        const active = own.filter((item) => item.status !== 'Cancelled');

        return {
            doctorId,
            doctorName: doctorName(doctorId, own[0]?.doctorName ?? ''),
            shifts: ownShifts.map((shift) => ({ shift, rows: buildShiftTimeline(shift, own, now) })),
            outside: active.filter((item) => !ownShifts.some((shift) => inside(shift, item))).map((appointment) => ({ kind: 'appointment', appointment })),
            cancelled: showCancelled ? own.filter((item) => item.status === 'Cancelled').map((appointment) => ({ kind: 'appointment', appointment })) : [],
        };
    });

    const start = (card: IAgendaCard) => card.shifts[0]?.shift.startAt ?? '9';
    return cards
        .filter((card) => card.shifts.length > 0 || card.outside.length > 0 || card.cancelled.length > 0)
        .sort((a, b) => start(a).localeCompare(start(b)) || a.doctorName.localeCompare(b.doctorName, 'ru'));
}
