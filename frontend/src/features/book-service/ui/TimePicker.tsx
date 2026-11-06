import React, { useMemo } from 'react';
import { getLocationTitle, type ISlot } from '@/entities/booking';
import { addDays, clinicToday, datePart, formatDayMonth, formatWeekdayShort, timePart } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import styles from './BookService.module.css';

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
const QUICK_COUNT = 4;

const isSame = (a: ISlot | null, b: ISlot) => a?.startAt === b.startAt && a.doctorId === b.doctorId;

/** «Сегодня», «Завтра» или «пн, 9 ноября». */
const dayLabel = (date: string) => {
    const today = clinicToday();
    if (date === today) return 'Сегодня';
    if (date === addDays(today, 1)) return 'Завтра';
    return `${formatWeekdayShort(date)}, ${formatDayMonth(date)}`;
};

/**
 * Специалист, день и время.
 * Сверху — ближайшее рекомендуемое время (встык к другим записям): так пациенту быстрее выбрать,
 * а расписание специалистов остаётся плотным. В сетке такие варианты отмечены точкой.
 */
export const TimePicker: React.FC<ITimePickerProps> = ({ slots, doctorId, onDoctorChange, day, onDayChange, selected, onSelect }) => {
    const doctors = useMemo(() => {
        const map = new Map<number, string>();
        slots.forEach((slot) => map.set(slot.doctorId, slot.doctorName));
        return [...map].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    }, [slots]);

    const forDoctor = useMemo(() => (doctorId ? slots.filter((slot) => slot.doctorId === doctorId) : slots), [slots, doctorId]);

    // Ближайшие рекомендуемые варианты; не больше двух в один день, чтобы был выбор дней
    const quick = useMemo(() => {
        const perDay = new Map<string, number>();
        const result: ISlot[] = [];
        for (const slot of forDoctor) {
            if (!slot.isRecommended) continue;
            const date = datePart(slot.startAt);
            if ((perDay.get(date) ?? 0) >= 2) continue;
            perDay.set(date, (perDay.get(date) ?? 0) + 1);
            result.push(slot);
            if (result.length === QUICK_COUNT) break;
        }
        return result;
    }, [forDoctor]);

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

    const pick = (slot: ISlot) => {
        onDayChange(datePart(slot.startAt));
        onSelect(slot);
    };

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

            {quick.length > 0 && (
                <div className={styles.quick}>
                    <span className={styles.quickTitle}>
                        <Icon name="sparkle" size={16} strokeWidth={2.2} />
                        Ближайшее удобное время
                    </span>
                    <div className={styles.quickList}>
                        {quick.map((slot) => (
                            <button
                                key={`${slot.doctorId}:${slot.startAt}`}
                                type="button"
                                className={`${styles.quickSlot} ${isSame(selected, slot) ? styles.quickSlotOn : ''}`}
                                aria-pressed={isSame(selected, slot)}
                                onClick={() => pick(slot)}
                            >
                                <strong>
                                    {dayLabel(datePart(slot.startAt))}, {timePart(slot.startAt)}
                                </strong>
                                <span>{slot.doctorName}</span>
                            </button>
                        ))}
                    </div>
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
                        {group.map((slot) => (
                            <button
                                key={slot.startAt}
                                type="button"
                                className={`${styles.time} ${slot.isRecommended ? styles.timeBest : ''} ${isSame(selected, slot) ? styles.timeOn : ''}`}
                                aria-pressed={isSame(selected, slot)}
                                title={slot.isRecommended ? 'Рекомендуемое время' : undefined}
                                onClick={() => onSelect(slot)}
                            >
                                <strong>{timePart(slot.startAt)}</strong>
                                <span className={styles.timeEnd}>до {timePart(slot.endAt)}</span>
                            </button>
                        ))}
                    </div>
                </div>
            ))}

            {groups.some((group) => group.some((slot) => slot.isRecommended)) && (
                <p className={styles.legend}>
                    <span className={styles.legendDot} aria-hidden="true" />
                    Точкой отмечено время, которое мы рекомендуем
                </p>
            )}
        </div>
    );
};
