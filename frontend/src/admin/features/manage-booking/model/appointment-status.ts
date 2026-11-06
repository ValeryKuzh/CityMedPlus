/** Статус записи: ждёт звонка, подтверждена, отменена. */
export type AppointmentStatus = 'Pending' | 'Confirmed' | 'Cancelled';

export const APPOINTMENT_STATUS_LABEL: Record<AppointmentStatus, string> = {
    Pending: 'Ждёт звонка',
    Confirmed: 'Подтверждена',
    Cancelled: 'Отменена',
};
