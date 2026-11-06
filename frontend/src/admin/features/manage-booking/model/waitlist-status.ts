/** Статус заявки в листе ожидания. */
export type WaitlistStatus = 'Active' | 'Booked' | 'Cancelled';

export const WAITLIST_STATUS_LABEL: Record<WaitlistStatus, string> = {
    Active: 'Ждут',
    Booked: 'Записаны',
    Cancelled: 'Закрыты',
};
