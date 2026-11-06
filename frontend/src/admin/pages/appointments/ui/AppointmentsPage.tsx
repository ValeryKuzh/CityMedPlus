import React, { useMemo, useState } from 'react';
import { CLINIC } from '@/shared/config';
import { addDays, clinicToday, datePart, formatDayLong, timePart, useAsyncData, useDebouncedValue } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import {
    APPOINTMENT_STATUS_LABEL,
    bookingAdminApi,
    formatPhone,
    ManualBookingDialog,
    useDoctorNames,
    type AppointmentStatus,
    type IAppointment,
    type IWaitlistEntry,
} from '@/admin/features/manage-booking';
import { getApiErrorMessage } from '@/admin/shared/lib';
import { PageHeader } from '@/admin/shared/ui/page-header';
import { WaitlistMatches } from './WaitlistMatches';
import styles from './AppointmentsPage.module.css';

type Period = 'today' | 'tomorrow' | 'week' | 'month';
type StatusTab = AppointmentStatus | 'all';

const PERIODS: { value: Period; label: string; days: [number, number] }[] = [
    { value: 'today', label: 'Сегодня', days: [0, 0] },
    { value: 'tomorrow', label: 'Завтра', days: [1, 1] },
    { value: 'week', label: '7 дней', days: [0, 6] },
    { value: 'month', label: '30 дней', days: [0, 29] },
];

const TABS: { value: StatusTab; label: string }[] = [
    { value: 'Pending', label: 'Ждут звонка' },
    { value: 'Confirmed', label: 'Подтверждены' },
    { value: 'Cancelled', label: 'Отменены' },
    { value: 'all', label: 'Все' },
];

const locationTitle = (locationId?: string | null) => CLINIC.locations.find((location) => location.id === locationId)?.shortTitle ?? '';

/** Записи пациентов: кому перезвонить, подтвердить или отменить. */
export const AppointmentsPage: React.FC = () => {
    const [period, setPeriod] = useState<Period>('week');
    const [tab, setTab] = useState<StatusTab>('Pending');
    const [doctorId, setDoctorId] = useState('');
    const [phone, setPhone] = useState('');
    const [version, setVersion] = useState(0);
    const [busyId, setBusyId] = useState<number | null>(null);
    const [manualOpen, setManualOpen] = useState(false);
    const [matches, setMatches] = useState<IWaitlistEntry[]>([]);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const today = clinicToday();
    const [fromOffset, toOffset] = PERIODS.find((item) => item.value === period)!.days;
    const from = addDays(today, fromOffset);
    const to = addDays(today, toOffset);
    const debouncedPhone = useDebouncedValue(phone.replace(/\D/g, ''), 300);

    const doctors = useDoctorNames();
    const appointments = useAsyncData(`admin-appointments:${from}:${to}:${doctorId}:${debouncedPhone}:${version}`, () =>
        bookingAdminApi.getAppointments({ from, to, doctorId: doctorId ? Number(doctorId) : undefined, phone: debouncedPhone || undefined }),
    );

    const counts = useMemo(() => {
        const list = appointments.data ?? [];
        return {
            Pending: list.filter((item) => item.status === 'Pending').length,
            Confirmed: list.filter((item) => item.status === 'Confirmed').length,
            Cancelled: list.filter((item) => item.status === 'Cancelled').length,
            all: list.length,
        };
    }, [appointments.data]);

    const visible = useMemo(() => (appointments.data ?? []).filter((item) => tab === 'all' || item.status === tab), [appointments.data, tab]);
    const byDay = useMemo(() => {
        const map = new Map<string, IAppointment[]>();
        visible.forEach((item) => map.set(datePart(item.startAt), [...(map.get(datePart(item.startAt)) ?? []), item]));
        return [...map];
    }, [visible]);

    const reload = () => setVersion((value) => value + 1);

    const confirm = async (item: IAppointment) => {
        setBusyId(item.id);
        try {
            await bookingAdminApi.confirmAppointment(item.id);
            setMessage({ type: 'success', text: `${item.patientName}: запись подтверждена.` });
            reload();
        } catch (error) {
            setMessage({ type: 'error', text: getApiErrorMessage(error) });
        } finally {
            setBusyId(null);
        }
    };

    const cancel = async (item: IAppointment) => {
        const reason = window.prompt(`Отменить запись ${item.patientName} на ${timePart(item.startAt)}? Причина (необязательно):`, '');
        if (reason === null) return;
        setBusyId(item.id);
        try {
            const result = await bookingAdminApi.cancelAppointment(item.id, reason.trim() || null);
            setMatches(result.waitlistMatches);
            setMessage({
                type: 'success',
                text: `Запись ${item.patientName} отменена.${result.waitlistMatches.length ? ' Освободившееся время можно предложить людям из листа ожидания — список ниже.' : ''}`,
            });
            reload();
        } catch (error) {
            setMessage({ type: 'error', text: getApiErrorMessage(error) });
        } finally {
            setBusyId(null);
        }
    };

    return (
        <>
            <PageHeader
                title="Записи"
                description="Записи с сайта ждут звонка: позвоните пациенту, подтвердите время или отмените запись."
                actions={
                    <button type="button" className="btn btn--accent" onClick={() => setManualOpen(true)}>
                        <Icon name="phone" strokeWidth={2.2} />
                        Записать по телефону
                    </button>
                }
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

            {matches.length > 0 && (
                <WaitlistMatches
                    entries={matches}
                    onClose={() => setMatches([])}
                    onBooked={(text) => {
                        setMatches([]);
                        setMessage({ type: 'success', text });
                        reload();
                    }}
                />
            )}

            <div className={styles.toolbar}>
                <div className={styles.segmented} role="group" aria-label="Период">
                    {PERIODS.map((item) => (
                        <button
                            key={item.value}
                            type="button"
                            className={`${styles.segment} ${period === item.value ? styles.segmentOn : ''}`}
                            aria-pressed={period === item.value}
                            onClick={() => setPeriod(item.value)}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
                <select className={`admin-input ${styles.filter}`} value={doctorId} onChange={(e) => setDoctorId(e.target.value)} aria-label="Специалист">
                    <option value="">Все специалисты</option>
                    {doctors.list.map((doctor) => (
                        <option key={doctor.id} value={doctor.id}>
                            {doctor.name}
                        </option>
                    ))}
                </select>
                <label className={styles.search}>
                    <Icon name="search" size={18} className={styles.searchIcon} />
                    <input type="search" className="admin-input" placeholder="Поиск по телефону" value={phone} onChange={(e) => setPhone(e.target.value)} aria-label="Поиск по телефону" />
                </label>
            </div>

            <div className={styles.tabs} role="group" aria-label="Статус">
                {TABS.map((item) => (
                    <button
                        key={item.value}
                        type="button"
                        className={`${styles.tab} ${tab === item.value ? styles.tabOn : ''}`}
                        aria-pressed={tab === item.value}
                        onClick={() => setTab(item.value)}
                    >
                        {item.label}
                        <span className={`${styles.tabCount} ${item.value === 'Pending' && counts.Pending > 0 ? styles.tabCountHot : ''}`}>{counts[item.value]}</span>
                    </button>
                ))}
            </div>

            {appointments.error ? (
                <div className={styles.state}>
                    <p>{getApiErrorMessage(appointments.error, 'Не удалось загрузить записи.')}</p>
                    <button type="button" className="btn btn--primary btn--sm" onClick={reload}>
                        Повторить
                    </button>
                </div>
            ) : !appointments.data ? (
                <div className={styles.state}>Загружаем записи…</div>
            ) : visible.length === 0 ? (
                <div className={styles.state}>{tab === 'Pending' ? 'Все записи обработаны — звонить некому.' : 'Записей за этот период нет.'}</div>
            ) : (
                <div className={`${styles.days} ${appointments.isLoading ? styles.stale : ''}`}>
                    {byDay.map(([day, items]) => (
                        <section key={day} className={styles.day}>
                            <h2 className={styles.dayTitle}>{formatDayLong(day)}</h2>
                            <ul className={styles.rows}>
                                {items.map((item) => (
                                    <li key={item.id} className={`${styles.row} ${item.status === 'Cancelled' ? styles.rowCancelled : ''}`}>
                                        <span className={styles.time}>
                                            {timePart(item.startAt)}
                                            <span className={styles.muted}>–{timePart(item.endAt)}</span>
                                        </span>
                                        <div className={styles.patient}>
                                            <strong>{item.patientName}</strong>
                                            <a href={`tel:${item.patientPhone}`} className={styles.phone}>
                                                {formatPhone(item.patientPhone)}
                                            </a>
                                            {item.comment && <span className={styles.comment}>«{item.comment}»</span>}
                                        </div>
                                        <div className={styles.service}>
                                            <span>{item.serviceTitle}</span>
                                            <span className={styles.muted}>
                                                {item.doctorName}
                                                {item.roomTitle && ` · ${locationTitle(item.locationId)}, ${item.roomTitle}`}
                                            </span>
                                        </div>
                                        <div className={styles.statusCell}>
                                            <span className={`${styles.status} ${styles[`status${item.status}`]}`}>{APPOINTMENT_STATUS_LABEL[item.status]}</span>
                                            <span className={styles.source}>{item.source === 'Online' ? 'с сайта' : 'менеджер'}</span>
                                            {item.cancelReason && <span className={styles.muted}>{item.cancelReason}</span>}
                                        </div>
                                        <div className={styles.actions}>
                                            {item.status === 'Pending' && (
                                                <button type="button" className="btn btn--primary btn--sm" disabled={busyId === item.id} onClick={() => confirm(item)}>
                                                    Подтвердить
                                                </button>
                                            )}
                                            {item.status !== 'Cancelled' && (
                                                <button type="button" className="btn btn--danger btn--sm" disabled={busyId === item.id} onClick={() => cancel(item)}>
                                                    Отменить
                                                </button>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>
            )}

            {manualOpen && (
                <ManualBookingDialog
                    onClose={() => setManualOpen(false)}
                    onSaved={(text) => {
                        setManualOpen(false);
                        setMessage({ type: 'success', text });
                        reload();
                    }}
                />
            )}
        </>
    );
};
