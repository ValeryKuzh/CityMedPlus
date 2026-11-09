import type { AppointmentStatus } from './appointment-status';

/** Запись, в которую превратилась заявка (поле appointment у заявки в статусе Booked). */
export interface IWaitlistAppointment {
    id: number;
    /** Местное время клиники */
    startAt: string;
    endAt: string;
    doctorId: number;
    doctorName: string;
    roomTitle?: string | null;
    /** id из CLINIC.locations */
    locationId?: string | null;
    status: AppointmentStatus;
}
