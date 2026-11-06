/** Тело POST /api/appointments/manual — запись, которую оформляет менеджер. */
export interface IAdminAppointmentRequest {
    serviceId: number;
    doctorId: number;
    /** «2026-11-09T16:05:00» — любое свободное время смены с шагом 5 минут */
    startAt: string;
    patientName: string;
    phone: string;
    comment?: string | null;
    confirmed: boolean;
}
