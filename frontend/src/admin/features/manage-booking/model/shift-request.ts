/** Тело POST/PUT /api/shifts. */
export interface IShiftRequest {
    doctorId: number;
    roomId: number;
    /** «2026-11-09» */
    date: string;
    /** «08:00:00» */
    startTime: string;
    endTime: string;
    /** Только при создании: повторить ещё на столько недель */
    repeatWeeks?: number;
}
