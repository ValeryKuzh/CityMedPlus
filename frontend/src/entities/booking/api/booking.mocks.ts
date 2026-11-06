import { addDays, clinicToday } from '@/shared/lib';
import type { ISlot } from '../model/slot';

// Демо-время для работы без бэкенда (VITE_USE_MOCKS=true): по будням 9:00–17:00, каждые 30 минут.
export function mockSlots(doctorId: number | undefined, durationMinutes = 30): ISlot[] {
    const doctors = doctorId ? [doctorId] : [1, 2];
    const today = clinicToday();
    const slots: ISlot[] = [];
    for (let day = 1; day <= 14; day++) {
        const date = addDays(today, day);
        const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
        if (weekday === 0 || weekday === 6) continue;
        for (const id of doctors) {
            for (let minutes = 9 * 60; minutes + durationMinutes <= 17 * 60; minutes += 30) {
                if ((minutes / 30 + id + day) % 3 === 0) continue; // часть времени «занята»
                const time = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}:00`;
                slots.push({
                    doctorId: id,
                    doctorName: id === 1 ? 'Андреев Михаил Сергеевич' : 'Белова Ирина Викторовна',
                    startAt: `${date}T${time(minutes)}`,
                    endAt: `${date}T${time(minutes + durationMinutes)}`,
                    roomTitle: id === 1 ? 'Кабинет 3' : 'Кабинет 1',
                    locationId: id === 1 ? 'room-53' : 'room-52',
                    isRecommended: (minutes / 30 + id + day) % 3 === 1,
                });
            }
        }
    }
    return slots;
}
