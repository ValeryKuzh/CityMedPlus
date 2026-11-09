/** Загрузка врача в день (DayLoad в Booking.Contracts): только категория, без чисел. */
export type DayLoad = 'None' | 'Free' | 'Few' | 'Busy';

export const DAY_LOAD_LABEL: Record<DayLoad, string> = {
    Free: 'Свободно',
    Few: 'Мало времени',
    Busy: 'Занято',
    None: 'Не принимает',
};
