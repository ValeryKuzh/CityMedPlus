/** SlotResponse из Booking API — время, на которое можно записаться. */
export interface ISlot {
    doctorId: number;
    doctorName: string;
    /** Местное время клиники: «2026-11-09T14:30:00» */
    startAt: string;
    endAt: string;
    roomTitle: string;
    /** Помещение центра: id из CLINIC.locations */
    locationId: string;
    /** Встык к другой записи или краю смены — лучшее время для плотного расписания, предлагаем первым */
    isRecommended: boolean;
}
