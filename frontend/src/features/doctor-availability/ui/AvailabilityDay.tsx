import React from 'react';
import { DAY_LOAD_LABEL, type DayLoad, type IDayAvailability } from '@/entities/booking';
import { formatDayLong } from '@/shared/lib';
import { Icon, type IconName } from '@/shared/ui/icon';
import { LOAD_CLASS } from '../lib/load-class';
import styles from './DoctorAvailability.module.css';

const LOAD_ICON: Partial<Record<DayLoad, IconName>> = { Free: 'check', Few: 'clock', Busy: 'close' };

interface IAvailabilityDayProps {
    day: IDayAvailability;
}

function getDayLabel(day: IDayAvailability): string {
    const [weekday, dayMonth] = formatDayLong(day.date).split(', ');
    return `${dayMonth}, ${weekday}: ${DAY_LOAD_LABEL[day.load].toLowerCase()}`;
}

export const AvailabilityDay: React.FC<IAvailabilityDayProps> = ({ day }) => {
    const icon = LOAD_ICON[day.load];
    const label = getDayLabel(day);
    const className = `${styles.day} ${LOAD_CLASS[day.load]}`;
    const content = (
        <>
            <span className={styles.dayNumber}>{Number(day.date.slice(8, 10))}</span>
            {icon && <Icon name={icon} size={14} strokeWidth={2.4} />}
            <span className={styles.dayState}>{DAY_LOAD_LABEL[day.load]}</span>
        </>
    );

    return (
        <div className={className} role="img" aria-label={label} data-date={day.date} data-load={day.load}>
            {content}
        </div>
    );
};
