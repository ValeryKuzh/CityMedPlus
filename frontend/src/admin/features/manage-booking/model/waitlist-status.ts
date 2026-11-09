/** Статус заявки пациента: новая (перезвонить), в брони (ждёт времени), записан, закрыта. */
export type WaitlistStatus = 'New' | 'Reserve' | 'Booked' | 'Cancelled';

export const WAITLIST_STATUS_LABEL: Record<WaitlistStatus, string> = {
    New: 'Перезвонить',
    Reserve: 'В брони',
    Booked: 'Записаны',
    Cancelled: 'Закрыты',
};
