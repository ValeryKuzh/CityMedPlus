/** Тело POST /api/appointments (BookAppointmentRequest в Booking.Contracts). */
export interface IBookingRequest {
    serviceId: number;
    doctorId: number;
    /** Время из ISlot.startAt */
    startAt: string;
    patientName: string;
    phone: string;
    comment?: string | null;
    /** Поле-ловушка для ботов: всегда пустое */
    website?: string;
}
