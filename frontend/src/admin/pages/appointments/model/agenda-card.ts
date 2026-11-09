import type { IShift, ShiftTimelineRow } from '@/admin/features/manage-booking';

/** Карточка специалиста в листе приёма: смены дня, записи вне смен и отменённые. */
export interface IAgendaCard {
    doctorId: number;
    doctorName: string;
    shifts: { shift: IShift; rows: ShiftTimelineRow[] }[];
    /** Активные записи, не попавшие ни в одну смену (смену удалили или сузили) */
    outside: ShiftTimelineRow[];
    cancelled: ShiftTimelineRow[];
}
