/** Кому и где ставится новая смена, когда нажали «+» в клетке недели. */
export interface ScheduleTarget {
    doctorId?: number;
    roomId?: number;
}
