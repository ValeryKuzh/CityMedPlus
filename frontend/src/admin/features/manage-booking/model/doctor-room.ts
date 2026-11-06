/** DoctorRoomResponse из Booking API — закреплённый кабинет специалиста. */
export interface IDoctorRoom {
    doctorId: number;
    roomId: number;
    roomTitle: string;
    /** Помещение центра: id из CLINIC.locations */
    locationId: string;
    /** false — кабинет выключен, новые смены в него не поставить */
    roomIsActive: boolean;
}
