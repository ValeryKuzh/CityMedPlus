import React from 'react';
import { formatDayMonth, formatWeekdayShort } from '@/shared/lib';
import styles from './SchedulePage.module.css';

interface IWeekHeaderProps {
    days: string[];
    today: string;
}

/** Шапка сетки недели: пустой угол и семь дней. */
export const WeekHeader: React.FC<IWeekHeaderProps> = ({ days, today }) => (
    <>
        <div className={styles.corner} />
        {days.map((day) => (
            <div key={day} className={`${styles.dayHead} ${day === today ? styles.dayToday : ''} ${day < today ? styles.dayPast : ''}`}>
                <span>{formatWeekdayShort(day)}</span>
                <strong>{formatDayMonth(day)}</strong>
            </div>
        ))}
    </>
);
