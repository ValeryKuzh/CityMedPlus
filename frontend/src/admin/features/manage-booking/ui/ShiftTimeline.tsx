import React from 'react';
import { datePart, formatDayMonth, timePart } from '@/shared/lib';
import { formatPhone } from '../lib/format-phone';
import { shortName } from '../lib/short-name';
import type { IAppointment } from '../model/appointment';
import { APPOINTMENT_STATUS_LABEL } from '../model/appointment-status';
import type { ShiftTimelineRow } from '../model/shift-timeline-row';
import styles from './BookingDialogs.module.css';

interface IShiftTimelineProps {
    rows: ShiftTimelineRow[];
    ariaLabel: string;
    /** Какая запись сейчас обрабатывается — её кнопки отключены */
    busyId?: number | null;
    onEdit?: (appointment: IAppointment) => void;
    onCancel?: (appointment: IAppointment) => void;
    onConfirm?: (appointment: IAppointment) => void;
    onDelete?: (appointment: IAppointment) => void;
    /** Плоский список по разным дням: у записи видна дата-кнопка перехода на день и имя специалиста */
    onPickDay?: (day: string) => void;
}

/** Записи по времени и свободные окна между ними. Кнопки действий появляются по переданным обработчикам. */
export const ShiftTimeline: React.FC<IShiftTimelineProps> = ({ rows, ariaLabel, busyId = null, onEdit, onCancel, onConfirm, onDelete, onPickDay }) => (
    <ul className={styles.timeline} aria-label={ariaLabel}>
        {rows.map((row) => {
            if (row.kind !== 'appointment') {
                return (
                    <li key={`${row.kind}-${row.startAt}`} className={`${styles.timelineRow} ${styles.timelineFree}`}>
                        <span className={styles.appTime}>
                            {timePart(row.startAt)}–{timePart(row.endAt)}
                        </span>
                        <span className={styles.muted}>{row.kind === 'past' ? 'Время прошло' : `Свободно, ${row.minutes} мин`}</span>
                    </li>
                );
            }

            const item = row.appointment;
            const cancelled = item.status === 'Cancelled';
            const busy = busyId === item.id;
            return (
                <li key={item.id} className={`${styles.timelineRow} ${cancelled ? styles.timelineCancelled : ''}`}>
                    <span className={styles.appTime}>
                        {onPickDay && (
                            <button type="button" className={styles.appDay} onClick={() => onPickDay(datePart(item.startAt))}>
                                {formatDayMonth(datePart(item.startAt))}
                            </button>
                        )}
                        <span>
                            {timePart(item.startAt)}–{timePart(item.endAt)}
                        </span>
                    </span>
                    <span className={styles.appInfo}>
                        <strong>{item.patientName}</strong>
                        <a href={`tel:${item.patientPhone}`} className={styles.appPhone}>
                            {formatPhone(item.patientPhone)}
                        </a>
                        <span className={styles.muted}>{onPickDay ? `${item.serviceTitle} · ${shortName(item.doctorName)}` : item.serviceTitle}</span>
                        {item.comment && <span className={styles.muted}>«{item.comment}»</span>}
                        {item.status !== 'Confirmed' && (
                            <span className={`${styles.appStatus} ${cancelled ? styles.appStatusCancelled : styles.appStatusPending}`}>
                                {APPOINTMENT_STATUS_LABEL[item.status]}
                                {item.cancelReason && `: ${item.cancelReason}`}
                            </span>
                        )}
                        {cancelled && onDelete && (
                            <span className={styles.appActions}>
                                <button type="button" className="btn btn--danger btn--sm" disabled={busy} onClick={() => onDelete(item)}>
                                    Удалить
                                </button>
                            </span>
                        )}
                        {!cancelled && (onConfirm || onEdit || onCancel) && (
                            <span className={styles.appActions}>
                                {item.status === 'Pending' && onConfirm && (
                                    <button type="button" className="btn btn--primary btn--sm" disabled={busy} onClick={() => onConfirm(item)}>
                                        Подтвердить
                                    </button>
                                )}
                                {onEdit && (
                                    <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => onEdit(item)}>
                                        Изменить
                                    </button>
                                )}
                                {onCancel && (
                                    <button type="button" className="btn btn--danger btn--sm" disabled={busy} onClick={() => onCancel(item)}>
                                        Отменить
                                    </button>
                                )}
                            </span>
                        )}
                    </span>
                </li>
            );
        })}
    </ul>
);
