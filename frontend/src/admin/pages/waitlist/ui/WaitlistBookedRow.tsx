import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { datePart, formatDayLong, formatDayMonth, timePart } from '@/shared/lib';
import { PREFERRED_TIME_LABEL } from '@/entities/booking';
import { formatPhone, useLocationTitle, type IWaitlistAppointment, type IWaitlistEntry } from '@/admin/features/manage-booking';
import { formatAge } from './formatAge';
import own from './WaitlistBookedRow.module.css';

interface IProps {
    entry: IWaitlistEntry;
    busy: boolean;
    onDelete: () => void;
}

const COMMENT_LIMIT = 90;

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const formatRange = (from: string, to: string) => (from === to ? formatDayMonth(from) : `${formatDayMonth(from)} — ${formatDayMonth(to)}`);

const placeOf = ({ locationId, roomTitle }: IWaitlistAppointment, locationTitle: (id: string) => string) =>
    [locationId ? locationTitle(locationId) : null, roomTitle].filter(Boolean).join(', ');

export const WaitlistBookedRow: React.FC<IProps> = ({ entry, busy, onDelete }) => {
    const [expanded, setExpanded] = useState(false);
    const locationTitle = useLocationTitle();
    const appointment = entry.appointment;
    const cancelled = appointment?.status === 'Cancelled';
    const place = appointment ? placeOf(appointment, locationTitle) : '';
    const longComment = (entry.comment?.length ?? 0) > COMMENT_LIMIT;

    return (
        <li className={own.row} data-waitlist-id={entry.id} data-booked-row>
            <div className={own.block}>
                <span className={own.caption}>Пациент</span>
                <a href={`tel:${entry.patientPhone}`} className={own.phone}>
                    {formatPhone(entry.patientPhone)}
                </a>
                <strong className={own.name}>{entry.patientName}</strong>
                {entry.comment && (
                    <span className={own.comment}>
                        <span className={expanded ? '' : own.clamped}>«{entry.comment}»</span>
                        {longComment && (
                            <button type="button" className={own.more} onClick={() => setExpanded((value) => !value)}>
                                {expanded ? 'Свернуть' : 'Показать полностью'}
                            </button>
                        )}
                    </span>
                )}
            </div>

            <div className={own.block}>
                <span className={own.caption}>Хотел(а)</span>
                <span className={own.service}>{entry.serviceTitle}</span>
                <span className={own.muted}>{entry.doctorName ?? 'Любой специалист'}</span>
                <span className={own.muted}>
                    {formatRange(entry.dateFrom, entry.dateTo)} · {PREFERRED_TIME_LABEL[entry.preferredTime]}
                </span>
                <span className={own.muted}>{formatAge(entry.createdAt)}</span>
            </div>

            {appointment ? (
                <div className={`${own.visit} ${own.wide} ${cancelled ? own.visitCancelled : ''}`} data-booked-visit>
                    <span className={own.caption}>Записан на</span>
                    <span className={own.date}>{capitalize(formatDayLong(datePart(appointment.startAt)))}</span>
                    <span className={own.time}>
                        {timePart(appointment.startAt)}–{timePart(appointment.endAt)}
                    </span>
                    <span className={own.doctor}>{appointment.doctorName}</span>
                    {place && <span className={own.muted}>{place}</span>}
                    {appointment.status !== 'Confirmed' && (
                        <span className={`${own.chip} ${cancelled ? own.chipCancelled : own.chipPending}`}>
                            {cancelled ? 'Запись отменена' : 'Ждёт подтверждения'}
                        </span>
                    )}
                </div>
            ) : (
                <div className={`${own.block} ${own.wide}`}>
                    <span className={own.caption}>Записан на</span>
                    <span className={own.muted}>Запись не найдена</span>
                </div>
            )}

            <div className={own.actions}>
                {appointment && (
                    <Link to={`/appointments?day=${datePart(appointment.startAt)}`} className="btn btn--ghost btn--sm">
                        Открыть в записях
                    </Link>
                )}
                <button type="button" className="btn btn--danger btn--sm" disabled={busy} onClick={onDelete}>
                    Удалить
                </button>
            </div>
        </li>
    );
};
