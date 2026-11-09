import React, { useState } from 'react';
import { DAY_LOAD_LABEL, type DayLoad } from '@/entities/booking';
import { formatDayMonth } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { CalendarDay, type DayRole } from './CalendarDay';
import { LOAD_ICON, LOAD_ORDER } from './lib/day-load-view';
import { buildMonthGrid, formatMonthYear, monthStart, nextMonth, previousMonth } from './lib/month-grid';
import { clampRange, RANGE_PRESETS } from './lib/range-presets';
import styles from './DateRangeCalendar.module.css';

const WEEKDAYS = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];

interface IDateRangeCalendarProps {
    /** «2026-11-09» */
    from: string;
    to: string;
    onChange: (from: string, to: string) => void;
    /** Первый доступный день, обычно сегодня */
    min: string;
    max: string;
    /** Загрузка врача по дням; дни без записи в карте остаются без отметки */
    dayMarks?: Map<string, DayLoad>;
}

function getRole(date: string, from: string, to: string): DayRole {
    if (date < from || date > to) return 'outside';
    if (from === to) return 'single';
    if (date === from) return 'start';
    if (date === to) return 'end';
    return 'inside';
}

const LEGEND_CLASS: Record<DayLoad, string> = { Free: styles.free, Few: styles.few, Busy: styles.busy, None: styles.none };

/** Календарь выбора диапазона дат: первый клик задаёт начало, второй конец. */
export const DateRangeCalendar: React.FC<IDateRangeCalendarProps> = ({ from, to, onChange, min, max, dayMarks }) => {
    const [month, setMonth] = useState(monthStart(from));
    const [awaitingEnd, setAwaitingEnd] = useState(false);
    const [hovered, setHovered] = useState<string | null>(null);

    const previewTo = awaitingEnd && hovered && hovered > from ? hovered : to;
    const hasMarks = dayMarks !== undefined && dayMarks.size > 0;

    const pick = (date: string) => {
        if (awaitingEnd && date >= from) {
            onChange(from, date);
            setAwaitingEnd(false);
        } else {
            onChange(date, date);
            setAwaitingEnd(true);
        }
        setHovered(null);
    };

    const applyPreset = (resolve: (today: string) => { from: string; to: string }) => {
        const range = clampRange(resolve(min), min, max);
        onChange(range.from, range.to);
        setMonth(monthStart(range.from));
        setAwaitingEnd(false);
    };

    return (
        <div className={styles.root}>
            <div className={styles.header}>
                <button
                    type="button"
                    className={styles.nav}
                    onClick={() => setMonth(previousMonth(month))}
                    disabled={month <= monthStart(min)}
                    aria-label="Предыдущий месяц"
                >
                    <Icon name="arrowLeft" size={18} />
                </button>
                <span className={styles.month} aria-live="polite">
                    {formatMonthYear(month)}
                </span>
                <button
                    type="button"
                    className={styles.nav}
                    onClick={() => setMonth(nextMonth(month))}
                    disabled={month >= monthStart(max)}
                    aria-label="Следующий месяц"
                >
                    <Icon name="arrowRight" size={18} />
                </button>
            </div>

            <div className={styles.grid} role="group" aria-label="Выбор дат" onPointerLeave={() => setHovered(null)}>
                {WEEKDAYS.map((weekday) => (
                    <span key={weekday} className={styles.weekday} aria-hidden="true">
                        {weekday}
                    </span>
                ))}
                {buildMonthGrid(month).map((week, weekIndex) =>
                    week.map((date, column) =>
                        date ? (
                            <CalendarDay
                                key={date}
                                date={date}
                                column={column}
                                role={getRole(date, from, previewTo)}
                                disabled={date < min || date > max}
                                load={dayMarks?.get(date)}
                                hasMarks={hasMarks}
                                onPick={pick}
                                onHover={setHovered}
                            />
                        ) : (
                            <span key={`${weekIndex}-${column}`} className={styles.empty} aria-hidden="true" />
                        ),
                    ),
                )}
            </div>

            {hasMarks && (
                <ul className={styles.legend}>
                    {LOAD_ORDER.map((load) => (
                        <li key={load} className={styles.legendItem}>
                            <span className={`${styles.legendMark} ${LEGEND_CLASS[load]}`} aria-hidden="true">
                                {LOAD_ICON[load] ? <Icon name={LOAD_ICON[load]} size={10} strokeWidth={3} /> : <span className={styles.dash} />}
                            </span>
                            {DAY_LOAD_LABEL[load]}
                        </li>
                    ))}
                </ul>
            )}

            <p className={styles.summary} aria-live="polite" data-testid="range-summary">
                {from === to ? formatDayMonth(from) : `С ${formatDayMonth(from)} по ${formatDayMonth(to)}`}
            </p>

            <div className={styles.presets} role="group" aria-label="Быстрый выбор">
                {RANGE_PRESETS.map((preset) => {
                    const range = clampRange(preset.resolve(min), min, max);
                    const active = range.from === from && range.to === to;
                    return (
                        <button
                            key={preset.id}
                            type="button"
                            className={`${styles.preset} ${active ? styles.presetOn : ''}`}
                            aria-pressed={active}
                            data-preset={preset.id}
                            onClick={() => applyPreset(preset.resolve)}
                        >
                            {preset.label}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};
