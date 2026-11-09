/** Удобная пациенту часть дня (PreferredTime в Booking.Contracts). */
export type PreferredTime = 'Any' | 'Morning' | 'Day' | 'Evening';

export const PREFERRED_TIME_LABEL: Record<PreferredTime, string> = {
    Any: 'Любое время',
    Morning: 'Утром (до 12:00)',
    Day: 'Днём (12:00–17:00)',
    Evening: 'Вечером (после 17:00)',
};
