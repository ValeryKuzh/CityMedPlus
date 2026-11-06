/** Тело POST /api/waitlist (JoinWaitlistRequest в Booking.Contracts). */
export interface IWaitlistRequest {
    serviceId: number;
    /** null — подойдёт любой специалист */
    doctorId?: number | null;
    /** «2026-11-09» */
    dateFrom: string;
    dateTo: string;
    patientName: string;
    phone: string;
    comment?: string | null;
    /** Поле-ловушка для ботов: всегда пустое */
    website?: string;
}
