import type { PreferredTime } from './preferred-time';

/** Тело POST /api/waitlist (JoinWaitlistRequest в Booking.Contracts): заявка на запись. */
export interface IAppointmentRequest {
    serviceId: number;
    /** null — подойдёт любой специалист */
    doctorId?: number | null;
    /** «2026-11-09» */
    dateFrom: string;
    dateTo: string;
    preferredTime: PreferredTime;
    patientName: string;
    phone: string;
    comment?: string | null;
    /** Поле-ловушка для ботов: всегда пустое */
    website?: string;
}
