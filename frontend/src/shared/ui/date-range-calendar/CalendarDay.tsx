import React from 'react';
import { DAY_LOAD_LABEL, type DayLoad } from '@/entities/booking';
import { formatDayLong, formatDayMonth } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { LOAD_ICON } from './lib/day-load-view';
import styles from './DateRangeCalendar.module.css';

export type DayRole = 'start' | 'end' | 'single' | 'inside' | 'outside';

const ROLE_LABEL: Record<DayRole, string> = {
    start: 'начало диапазона',
    end: 'конец диапазона',
    single: 'начало и конец диапазона',
    inside: 'в диапазоне',
    outside: '',
};

const ROLE_CLASS: Record<DayRole, string> = {
    start: `${styles.cellIn} ${styles.cellStart}`,
    end: `${styles.cellIn} ${styles.cellEnd}`,
    single: '',
    inside: styles.cellIn,
    outside: '',
};

const LOAD_CLASS: Record<DayLoad, string> = {
    Free: styles.free,
    Few: styles.few,
    Busy: styles.busy,
    None: styles.none,
};

interface ICalendarDayProps {
    date: string;
    column: number;
    role: DayRole;
    disabled: boolean;
    load?: DayLoad;
    hasMarks: boolean;
    onPick: (date: string) => void;
    onHover: (date: string) => void;
}

function getLabel(date: string, role: DayRole, load?: DayLoad): string {
    const weekday = formatDayLong(date).split(', ')[0];
    const parts = [`${formatDayMonth(date)}, ${weekday}`];
    if (ROLE_LABEL[role]) parts.push(ROLE_LABEL[role]);
    if (load) parts.push(DAY_LOAD_LABEL[load].toLowerCase());
    return parts.join(', ');
}

export const CalendarDay: React.FC<ICalendarDayProps> = ({ date, column, role, disabled, load, hasMarks, onPick, onHover }) => {
    const isEnd = role === 'start' || role === 'end' || role === 'single';
    const icon = load && LOAD_ICON[load];
    const cellClass = [
        styles.cell,
        ROLE_CLASS[role],
        column === 0 ? styles.rowStart : '',
        column === 6 ? styles.rowEnd : '',
    ].join(' ');

    return (
        <div className={cellClass}>
            <button
                type="button"
                className={`${styles.day} ${isEnd ? styles.dayEnd : ''} ${load ? LOAD_CLASS[load] : ''}`}
                disabled={disabled}
                aria-pressed={isEnd}
                aria-label={getLabel(date, role, load)}
                title={load ? DAY_LOAD_LABEL[load] : undefined}
                data-date={date}
                data-load={load}
                onClick={() => onPick(date)}
                onPointerEnter={(event) => event.pointerType === 'mouse' && onHover(date)}
            >
                <span className={styles.dayNumber}>{Number(date.slice(8, 10))}</span>
                {hasMarks && (
                    <span className={styles.mark} aria-hidden="true">
                        {load && (icon ? <Icon name={icon} size={11} strokeWidth={3} /> : <span className={styles.dash} />)}
                    </span>
                )}
            </button>
        </div>
    );
};
