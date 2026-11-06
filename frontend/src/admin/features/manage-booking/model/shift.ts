/** ShiftResponse из Booking API — смена специалиста с загрузкой. */
export interface IShift {
    id: number;
    doctorId: number;
    roomId: number;
    roomTitle: string;
    locationId: string;
    /** Местное время клиники: «2026-11-09T08:00:00» */
    startAt: string;
    endAt: string;
    /** Сколько минут смены занято записями */
    bookedMinutes: number;
    appointmentsCount: number;
}
