import React from 'react';
import { minutesOfDay, timePart } from '@/shared/lib';
import type { IShift } from '@/admin/features/manage-booking';
import styles from './SchedulePage.module.css';

interface IShiftChipProps {
    shift: IShift;
    /** Вторая строка: кабинет в виде «по специалистам», специалист в виде «по кабинетам» */
    caption: string;
    /** Чья смена — для подсказки при наведении */
    ownerName: string;
    onOpen: () => void;
}

/** Смена в клетке недели: время, подпись и число записей; цвет показывает загрузку. */
export const ShiftChip: React.FC<IShiftChipProps> = ({ shift, caption, ownerName, onOpen }) => {
    const total = minutesOfDay(shift.endAt) - minutesOfDay(shift.startAt);
    const load = shift.appointmentsCount === 0 ? '' : shift.bookedMinutes / total >= 0.9 ? styles.shiftFull : styles.shiftBusy;

    return (
        <button type="button" className={`${styles.shift} ${load}`} onClick={onOpen} title={`${ownerName}: занято ${shift.bookedMinutes} из ${total} мин`}>
            <span className={styles.shiftTime}>
                {timePart(shift.startAt)}–{timePart(shift.endAt)}
            </span>
            <span className={styles.shiftMeta}>{caption}</span>
            {shift.appointmentsCount > 0 && <span className={styles.shiftCount}>{shift.appointmentsCount} зап.</span>}
        </button>
    );
};
