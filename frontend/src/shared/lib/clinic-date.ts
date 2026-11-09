// Даты и время расписания приходят строками местного времени клиники: «2026-11-09T14:30:00».
// Работаем со строками напрямую, без new Date(...) — иначе браузер в другом часовом поясе сдвинет время.

export const CLINIC_TIME_ZONE = 'Europe/Minsk';

/** Сегодня по времени клиники: «2026-11-09». */
export function clinicToday(): string {
    // en-CA форматирует дату как YYYY-MM-DD
    return new Intl.DateTimeFormat('en-CA', { timeZone: CLINIC_TIME_ZONE }).format(new Date());
}

/** Сейчас по времени клиники: «2026-11-09T14:30:00». */
export function clinicNow(): string {
    // sv-SE форматирует как «2026-11-09 14:30:00»
    return new Intl.DateTimeFormat('sv-SE', { timeZone: CLINIC_TIME_ZONE, dateStyle: 'short', timeStyle: 'medium' }).format(new Date()).replace(' ', 'T');
}

/** «2026-11-09» + n дней. */
export function addDays(isoDate: string, days: number): string {
    const date = new Date(`${isoDate}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
}

/** Понедельник недели, в которую попадает дата. */
export function startOfWeek(isoDate: string): string {
    const weekday = new Date(`${isoDate}T12:00:00Z`).getUTCDay();
    return addDays(isoDate, -((weekday + 6) % 7));
}

/** Дата из «2026-11-09T14:30:00». */
export const datePart = (dateTime: string): string => dateTime.slice(0, 10);

/** Время «14:30» из «2026-11-09T14:30:00». */
export const timePart = (dateTime: string): string => dateTime.slice(11, 16);

/** Минуты от полуночи для «14:30» или «2026-11-09T14:30:00». */
export function minutesOfDay(value: string): number {
    const time = value.length > 5 ? timePart(value) : value;
    return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
}

const weekdayFormat = new Intl.DateTimeFormat('ru-RU', { weekday: 'short', timeZone: 'UTC' });
const longWeekdayFormat = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', timeZone: 'UTC' });
const dayMonthFormat = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', timeZone: 'UTC' });

const atNoon = (isoDate: string) => new Date(`${isoDate}T12:00:00Z`);

/** «пн» */
export const formatWeekdayShort = (isoDate: string): string => weekdayFormat.format(atNoon(isoDate)).replace('.', '');

/** «9 ноября» */
export const formatDayMonth = (isoDate: string): string => dayMonthFormat.format(atNoon(isoDate));

/** «понедельник, 9 ноября» */
export const formatDayLong = (isoDate: string): string =>
    `${longWeekdayFormat.format(atNoon(isoDate))}, ${formatDayMonth(isoDate)}`;
