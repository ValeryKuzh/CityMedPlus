import React, { useMemo } from 'react';
import { getLocationTitle, type ISlot } from '@/entities/booking';
import { addDays, clinicToday, datePart, formatDayMonth, formatWeekdayShort, timePart } from '@/shared/lib';
import styles from './AppointmentPage.module.css';

interface ITimePickerProps {
    slots: ISlot[];
    /** undefined — любой специалист */
    doctorId?: number;
    onDoctorChange: (doctorId: number | undefined) => void;
    day: string | null;
    onDayChange: (day: string) => void;
    selected: ISlot | null;
    onSelect: (slot: ISlot) => void;
}

const MAX_DAYS = 30;

/** Шаг 2: специалист, день и время. */
export const TimePicker: React.FC<ITimePickerProps> = ({ slots, doctorId, onDoctorChange, day, onDayChange, selected, onSelect }) => {
    const doctors = useMemo(() => {
        const map = new Map<number, string>();
        slots.forEach((slot) => map.set(slot.doctorId, slot.doctorName));
        return [...map].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    }, [slots]);

    const forDoctor = useMemo(() => (doctorId ? slots.filter((slot) => slot.doctorId === doctorId) : slots), [slots, doctorId]);

    // Лента дней: от сегодня до последнего дня со свободным временем
    const days = useMemo(() => {
        const counts = new Map<string, number>();
        forDoctor.forEach((slot) => counts.set(datePart(slot.startAt), (counts.get(datePart(slot.startAt)) ?? 0) + 1));
        const last = [...counts.keys()].sort().at(-1);
        if (!last) return [];
        const result: { date: string; count: number }[] = [];
        for (let date = clinicToday(); date <= last && result.length < MAX_DAYS; date = addDays(date, 1)) {
            result.push({ date, count: counts.get(date) ?? 0 });
        }
        return result;
    }, [forDoctor]);

    const activeDay = day && days.some((item) => item.date === day && item.count > 0) ? day : days.find((item) => item.count > 0)?.date;

    // Время выбранного дня по специалистам
    const groups = useMemo(() => {
        const map = new Map<number, ISlot[]>();
        forDoctor
            .filter((slot) => datePart(slot.startAt) === activeDay)
            .forEach((slot) => map.set(slot.doctorId, [...(map.get(slot.doctorId) ?? []), slot]));
        return [...map.values()];
    }, [forDoctor, activeDay]);

    return (
        <div className={styles.timePicker}>
            {doctors.length > 1 && (
                <div className={styles.chips} role="group" aria-label="Специалист">
                    <button
                        type="button"
                        className={`${styles.chip} ${doctorId === undefined ? styles.chipOn : ''}`}
                        aria-pressed={doctorId === undefined}
                        onClick={() => onDoctorChange(undefined)}
                    >
                        Любой специалист
                    </button>
                    {doctors.map((doctor) => (
                        <button
                            key={doctor.id}
                            type="button"
                            className={`${styles.chip} ${doctorId === doctor.id ? styles.chipOn : ''}`}
                            aria-pressed={doctorId === doctor.id}
                            onClick={() => onDoctorChange(doctor.id)}
                        >
                            {doctor.name}
                        </button>
                    ))}
                </div>
            )}

            <div className={styles.days} role="group" aria-label="День">
                {days.map((item) => (
                    <button
                        key={item.date}
                        type="button"
                        className={`${styles.day} ${item.date === activeDay ? styles.dayOn : ''}`}
                        disabled={item.count === 0}
                        aria-pressed={item.date === activeDay}
                        onClick={() => onDayChange(item.date)}
                    >
                        <span className={styles.dayWeek}>{formatWeekdayShort(item.date)}</span>
                        <span className={styles.dayNumber}>{Number(item.date.slice(8, 10))}</span>
                        <span className={styles.dayMonth}>{formatDayMonth(item.date).split(' ')[1]?.slice(0, 3)}</span>
                    </button>
                ))}
            </div>

            {groups.map((group) => (
                <div key={group[0].doctorId} className={styles.timeGroup}>
                    <div className={styles.timeGroupHead}>
                        <strong>{group[0].doctorName}</strong>
                        <span className={styles.muted}>
                            {getLocationTitle(group[0].locationId)} · {group[0].roomTitle}
                        </span>
                    </div>
                    <div className={styles.times}>
                        {group.map((slot) => {
                            const isSelected = selected?.startAt === slot.startAt && selected.doctorId === slot.doctorId;
                            return (
                                <button
                                    key={slot.startAt}
                                    type="button"
                                    className={`${styles.time} ${isSelected ? styles.timeOn : ''}`}
                                    aria-pressed={isSelected}
                                    onClick={() => onSelect(slot)}
                                >
                                    {timePart(slot.startAt)}
                                </button>
                            );
                        })}
                    </div>
                </div>
            ))}
        </div>
    );
};
