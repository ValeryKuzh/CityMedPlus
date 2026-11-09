import { toClinicLocal } from './to-clinic-local';

const dateFormat = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** «9 ноября 2026, 14:30» из времени клиники. */
export function formatNewsDate(value: string): string {
    const local = toClinicLocal(value);
    return `${dateFormat.format(new Date(`${local.slice(0, 10)}T12:00:00Z`))}, ${local.slice(11, 16)}`;
}
