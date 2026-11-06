import type { IAppointment } from './appointment';
import type { IWaitlistEntry } from './waitlist-entry';

/** CancelAppointmentResponse: отменённая запись и кому из листа ожидания подходит освободившееся время. */
export interface ICancelResult {
    appointment: IAppointment;
    waitlistMatches: IWaitlistEntry[];
}
