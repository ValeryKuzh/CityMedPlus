import type { ISlot } from '@/entities/booking';
import type { WaitlistStatus } from './waitlist-status';

/** WaitlistEntryResponse из Booking API — заявка и подходящее ей свободное время. */
export interface IWaitlistEntry {
    id: number;
    serviceId: number;
    serviceTitle: string;
    /** null — подойдёт любой специалист */
    doctorId?: number | null;
    doctorName?: string | null;
    dateFrom: string;
    dateTo: string;
    patientName: string;
    patientPhone: string;
    comment?: string | null;
    status: WaitlistStatus;
    createdAt: string;
    appointmentId?: number | null;
    /** Ближайшее свободное время (только у активных) */
    matches: ISlot[];
}
