import React from 'react';
import { bookingApi, DAY_LOAD_LABEL, type DayLoad } from '@/entities/booking';
import { addDays, clinicToday, useAsyncData } from '@/shared/lib';
import { buildCalendar } from '../lib/build-calendar';
import { LOAD_CLASS } from '../lib/load-class';
import { AvailabilityDay } from './AvailabilityDay';
import styles from './DoctorAvailability.module.css';

const WEEKDAYS = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];
const LEGEND: DayLoad[] = ['Free', 'Few', 'Busy', 'None'];
const WINDOW_DAYS = 21;

interface IDoctorAvailabilityProps {
    doctorId: number;
}

/** Примерная занятость врача на 3 недели вперёд: только категория дня, без чисел. Точное время согласует администратор. */
export const DoctorAvailability: React.FC<IDoctorAvailabilityProps> = ({ doctorId }) => {
    const today = clinicToday();
    const { data, error, isLoading } = useAsyncData(`availability:${doctorId}:${today}`, () =>
        bookingApi.getAvailability(doctorId, today, addDays(today, WINDOW_DAYS - 1)),
    );

    if (isLoading) return <div className={styles.skeleton} aria-busy="true" data-testid="availability-skeleton" />;
    if (error || !data || data.every((day) => day.load === 'None')) return null;

    return (
        <div className={styles.root} data-testid="doctor-availability">
            <div className={styles.grid} role="group" aria-label="Расписание приёма по дням">
                {WEEKDAYS.map((weekday) => (
                    <span key={weekday} className={styles.weekday} aria-hidden="true">
                        {weekday}
                    </span>
                ))}
                {buildCalendar(data).map((week, weekIndex) =>
                    week.map((day, dayIndex) =>
                        day ? (
                            <AvailabilityDay key={day.date} day={day} />
                        ) : (
                            <span key={`${weekIndex}-${dayIndex}`} className={styles.empty} aria-hidden="true" />
                        ),
                    ),
                )}
            </div>

            <ul className={styles.legend}>
                {LEGEND.map((load) => (
                    <li key={load} className={styles.legendItem}>
                        <span className={`${styles.legendMark} ${LOAD_CLASS[load]}`} aria-hidden="true" />
                        {DAY_LOAD_LABEL[load]}
                    </li>
                ))}
            </ul>
            <p className={styles.note}>Примерное расписание. Точное время согласуем по телефону.</p>
        </div>
    );
};
