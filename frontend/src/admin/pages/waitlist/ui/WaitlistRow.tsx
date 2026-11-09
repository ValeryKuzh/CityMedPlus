import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { datePart, formatDayMonth, timePart } from '@/shared/lib';
import { PREFERRED_TIME_LABEL } from '@/entities/booking';
import { formatPhone, shortName, WAITLIST_STATUS_LABEL, type IWaitlistEntry, type ISlot, type WaitlistStatus } from '@/admin/features/manage-booking';
import { ageMinutes, formatAge } from './formatAge';
import own from './WaitlistRow.module.css';

interface IProps {
    entry: IWaitlistEntry;
    busy: boolean;
    onBook: (slot: ISlot) => void;
    onStatus: (status: WaitlistStatus, success: string) => void;
    onBookOther: () => void;
    onDelete: () => void;
}

const COMMENT_LIMIT = 90;
const STALE_MINUTES = 24 * 60;

const formatRange = (from: string, to: string) => (from === to ? formatDayMonth(from) : `${formatDayMonth(from)} — ${formatDayMonth(to)}`);

export const WaitlistRow: React.FC<IProps> = ({ entry, busy, onBook, onStatus, onBookOther, onDelete }) => {
    const [expanded, setExpanded] = useState(false);
    const open = entry.status === 'New' || entry.status === 'Reserve';
    const stale = entry.status === 'New' && ageMinutes(entry.createdAt) > STALE_MINUTES;
    const longComment = (entry.comment?.length ?? 0) > COMMENT_LIMIT;

    return (
        <li className={`${own.row} ${entry.status === 'Cancelled' ? own.closed : ''}`} data-waitlist-id={entry.id}>
            <div className={own.patient}>
                <a href={`tel:${entry.patientPhone}`} className={own.phone}>
                    {formatPhone(entry.patientPhone)}
                </a>
                <strong className={own.name}>{entry.patientName}</strong>
                <span className={`${own.age} ${stale ? own.stale : ''}`}>{formatAge(entry.createdAt)}</span>
            </div>

            <div className={own.request}>
                <span className={own.service}>{entry.serviceTitle}</span>
                <span className={own.muted}>{entry.doctorName ?? 'Любой специалист'}</span>
                <span className={own.muted}>
                    {formatRange(entry.dateFrom, entry.dateTo)} · {PREFERRED_TIME_LABEL[entry.preferredTime]}
                </span>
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

            <div className={own.matches}>
                {open ? (
                    entry.matches.length > 0 ? (
                        entry.matches.map((slot) => (
                            <button
                                key={`${slot.doctorId}:${slot.startAt}`}
                                type="button"
                                className={`btn btn--primary btn--sm ${own.slot}`}
                                disabled={busy}
                                title={`Записать к ${slot.doctorName}`}
                                onClick={() => onBook(slot)}
                            >
                                <b>
                                    {formatDayMonth(datePart(slot.startAt))}, {timePart(slot.startAt)}
                                </b>
                                <span>{shortName(slot.doctorName)}</span>
                            </button>
                        ))
                    ) : (
                        <span className={own.muted}>Свободного времени пока нет</span>
                    )
                ) : entry.status === 'Booked' ? (
                    <span className={own.muted}>
                        {WAITLIST_STATUS_LABEL.Booked}
                        {entry.appointmentId != null && (
                            <>
                                {' · '}
                                <Link to="/appointments" className={own.link}>
                                    запись №{entry.appointmentId}
                                </Link>
                            </>
                        )}
                    </span>
                ) : (
                    <span className={own.muted}>{WAITLIST_STATUS_LABEL[entry.status]}</span>
                )}
                {open && (
                    <button type="button" className={`btn btn--ghost btn--sm ${own.other}`} disabled={busy} onClick={onBookOther}>
                        Записать на другое время
                    </button>
                )}
            </div>

            <div className={own.actions}>
                {entry.status === 'New' && (
                    <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => onStatus('Reserve', 'Заявка перенесена в бронь.')}>
                        В бронь
                    </button>
                )}
                {open && (
                    <button type="button" className="btn btn--danger btn--sm" disabled={busy} onClick={() => onStatus('Cancelled', 'Заявка закрыта.')}>
                        Закрыть
                    </button>
                )}
                {entry.status === 'Cancelled' && (
                    <>
                        <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => onStatus('New', 'Заявка снова в работе.')}>
                            Вернуть
                        </button>
                        <button type="button" className="btn btn--danger btn--sm" disabled={busy} onClick={onDelete}>
                            Удалить
                        </button>
                    </>
                )}
            </div>
        </li>
    );
};
