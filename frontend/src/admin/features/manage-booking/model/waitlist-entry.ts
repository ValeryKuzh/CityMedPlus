import type { PreferredTime } from '@/entities/booking';
import type { ISlot } from './slot';
import type { IWaitlistAppointment } from './waitlist-appointment';
import type { WaitlistStatus } from './waitlist-status';

/** WaitlistEntryResponse из Booking API — заявка пациента и подходящее ей свободное время. */
export interface IWaitlistEntry {
    id: number;
    serviceId: number;
    serviceTitle: string;
    /** null — подойдёт любой специалист */
    doctorId?: number | null;
    doctorName?: string | null;
    dateFrom: string;
    dateTo: string;
    preferredTime: PreferredTime;
    patientName: string;
    patientPhone: string;
    comment?: string | null;
    status: WaitlistStatus;
    createdAt: string;
    appointmentId?: number | null;
    /** Запись по заявке (только у Booked); null, если записи уже нет */
    appointment?: IWaitlistAppointment | null;
    /** Ближайшее свободное время (у новых заявок и брони) */
    matches: ISlot[];
}
