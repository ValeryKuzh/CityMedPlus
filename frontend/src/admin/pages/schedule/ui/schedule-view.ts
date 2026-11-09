/** Как разложена неделя: строка на специалиста или строка на кабинет. */
export type ScheduleView = 'doctors' | 'rooms';

export const SCHEDULE_VIEWS: { value: ScheduleView; label: string }[] = [
    { value: 'doctors', label: 'По специалистам' },
    { value: 'rooms', label: 'По кабинетам' },
];
