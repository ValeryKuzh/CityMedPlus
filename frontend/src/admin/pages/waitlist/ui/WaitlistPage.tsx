import React, { useState } from 'react';
import { datePart, formatDayMonth, timePart, useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import {
    bookingAdminApi,
    formatPhone,
    shortName,
    WAITLIST_STATUS_LABEL,
    type IWaitlistEntry,
    type WaitlistStatus,
} from '@/admin/features/manage-booking';
import { getApiErrorMessage } from '@/admin/shared/lib';
import { PageHeader } from '@/admin/shared/ui/page-header';
import styles from '../../appointments/ui/AppointmentsPage.module.css';
import own from './WaitlistPage.module.css';

const TABS: WaitlistStatus[] = ['Active', 'Booked', 'Cancelled'];

const formatRange = (from: string, to: string) => (from === to ? formatDayMonth(from) : `${formatDayMonth(from)} — ${formatDayMonth(to)}`);

/** Лист ожидания: у каждой заявки — ближайшее подходящее свободное время, записать можно в один клик. */
export const WaitlistPage: React.FC = () => {
    const [status, setStatus] = useState<WaitlistStatus>('Active');
    const [version, setVersion] = useState(0);
    const [busyId, setBusyId] = useState<number | null>(null);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const entries = useAsyncData(`admin-waitlist:${status}:${version}`, () => bookingAdminApi.getWaitlist(status));

    const act = async (entry: IWaitlistEntry, action: () => Promise<unknown>, success: string) => {
        setBusyId(entry.id);
        try {
            await action();
            setMessage({ type: 'success', text: success });
            setVersion((value) => value + 1);
        } catch (error) {
            setMessage({ type: 'error', text: getApiErrorMessage(error) });
        } finally {
            setBusyId(null);
        }
    };

    return (
        <>
            <PageHeader
                title="Лист ожидания"
                description="Пациенты, которым не хватило времени. Как только у специалиста освобождается подходящее окно, оно появляется рядом с заявкой — позвоните и запишите."
            />

            {message && (
                <div className={`${styles.message} ${message.type === 'error' ? styles.messageError : ''}`} role="status">
                    <Icon name={message.type === 'error' ? 'alert' : 'check'} size={18} strokeWidth={2.2} />
                    <span>{message.text}</span>
                    <button type="button" className={styles.messageClose} onClick={() => setMessage(null)} aria-label="Закрыть">
                        <Icon name="close" size={16} strokeWidth={2.2} />
                    </button>
                </div>
            )}

            <div className={styles.tabs} role="group" aria-label="Статус">
                {TABS.map((item) => (
                    <button key={item} type="button" className={`${styles.tab} ${status === item ? styles.tabOn : ''}`} aria-pressed={status === item} onClick={() => setStatus(item)}>
                        {WAITLIST_STATUS_LABEL[item]}
                    </button>
                ))}
            </div>

            {entries.error ? (
                <div className={styles.state}>{getApiErrorMessage(entries.error, 'Не удалось загрузить лист ожидания.')}</div>
            ) : !entries.data ? (
                <div className={styles.state}>Загружаем…</div>
            ) : entries.data.length === 0 ? (
                <div className={styles.state}>{status === 'Active' ? 'В листе ожидания никого нет.' : 'Заявок нет.'}</div>
            ) : (
                <ul className={`${styles.rows} ${entries.isLoading ? styles.stale : ''}`}>
                    {entries.data.map((entry) => (
                        <li key={entry.id} className={own.row}>
                            <div className={styles.patient}>
                                <strong>{entry.patientName}</strong>
                                <a href={`tel:${entry.patientPhone}`} className={styles.phone}>
                                    {formatPhone(entry.patientPhone)}
                                </a>
                                {entry.comment && <span className={styles.comment}>«{entry.comment}»</span>}
                            </div>
                            <div className={styles.service}>
                                <span>{entry.serviceTitle}</span>
                                <span className={styles.muted}>
                                    {entry.doctorName ?? 'Любой специалист'} · {formatRange(entry.dateFrom, entry.dateTo)}
                                </span>
                            </div>
                            <div className={own.matches}>
                                {entry.status === 'Active' ? (
                                    entry.matches.length > 0 ? (
                                        entry.matches.map((slot) => (
                                            <button
                                                key={`${slot.doctorId}:${slot.startAt}`}
                                                type="button"
                                                className="btn btn--primary btn--sm"
                                                disabled={busyId === entry.id}
                                                title={`Записать к ${slot.doctorName}`}
                                                onClick={() =>
                                                    window.confirm(
                                                        `Записать ${entry.patientName} на ${formatDayMonth(datePart(slot.startAt))}, ${timePart(slot.startAt)} к ${slot.doctorName}? Сначала договоритесь с пациентом по телефону.`,
                                                    ) &&
                                                    act(
                                                        entry,
                                                        () => bookingAdminApi.bookFromWaitlist(entry.id, slot.doctorId, slot.startAt),
                                                        `${entry.patientName} записан(а) на ${formatDayMonth(datePart(slot.startAt))}, ${timePart(slot.startAt)}.`,
                                                    )
                                                }
                                            >
                                                {formatDayMonth(datePart(slot.startAt))}, {timePart(slot.startAt)} · {shortName(slot.doctorName)}
                                            </button>
                                        ))
                                    ) : (
                                        <span className={styles.muted}>Свободного времени пока нет</span>
                                    )
                                ) : (
                                    <span className={styles.muted}>{WAITLIST_STATUS_LABEL[entry.status]}</span>
                                )}
                            </div>
                            <div className={styles.actions}>
                                {entry.status === 'Active' ? (
                                    <button
                                        type="button"
                                        className="btn btn--danger btn--sm"
                                        disabled={busyId === entry.id}
                                        onClick={() => act(entry, () => bookingAdminApi.setWaitlistStatus(entry.id, 'Cancelled'), 'Заявка закрыта.')}
                                    >
                                        Закрыть
                                    </button>
                                ) : entry.status === 'Cancelled' ? (
                                    <button
                                        type="button"
                                        className="btn btn--ghost btn--sm"
                                        disabled={busyId === entry.id}
                                        onClick={() => act(entry, () => bookingAdminApi.setWaitlistStatus(entry.id, 'Active'), 'Заявка снова в работе.')}
                                    >
                                        Вернуть
                                    </button>
                                ) : null}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
};
