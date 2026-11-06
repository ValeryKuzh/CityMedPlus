import type { AppointmentStatus } from './appointment-status';

/** AppointmentResponse из Booking API — запись для админки. */
export interface IAppointment {
    id: number;
    doctorId: number;
    doctorName: string;
    serviceId: number;
    serviceTitle: string;
    durationMinutes: number;
    /** Местное время клиники */
    startAt: string;
    endAt: string;
    roomTitle?: string | null;
    locationId?: string | null;
    patientName: string;
    /** +375XXXXXXXXX */
    patientPhone: string;
    comment?: string | null;
    status: AppointmentStatus;
    source: 'Online' | 'Admin';
    /** UTC */
    createdAt: string;
    confirmedAt?: string | null;
    cancelledAt?: string | null;
    cancelReason?: string | null;
}
