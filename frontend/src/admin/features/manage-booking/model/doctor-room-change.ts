import type { IDoctorRoom } from './doctor-room';

/** DoctorRoomChangeResponse — итог смены закреплённого кабинета. */
export interface IDoctorRoomChange {
    assignment: IDoctorRoom;
    /** Сколько будущих смен перенесено в новый кабинет */
    movedShifts: number;
    /** Дни (дд.мм), где новый кабинет занят — там смены остались в прежнем */
    skippedDays: string[];
}
