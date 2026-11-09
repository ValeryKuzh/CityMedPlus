import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { addDays, clinicNow, clinicToday, datePart, formatDayLong, formatDayMonth, timePart, useAsyncData, useDebouncedValue } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import {
    AppointmentEditDialog,
    bookingAdminApi,
    ManualBookingDialog,
    ShiftTimeline,
    useDoctorNames,
    type IAppointment,
    type IWaitlistEntry,
} from '@/admin/features/manage-booking';
import { getApiErrorMessage } from '@/admin/shared/lib';
import { PageHeader } from '@/admin/shared/ui/page-header';
import { Checkbox } from '@/admin/shared/ui/checkbox';
import { buildDayAgenda } from '../lib/build-day-agenda';
import { AgendaCard } from './AgendaCard';
import { WaitlistMatches } from './WaitlistMatches';
import styles from './AppointmentsPage.module.css';

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const SEARCH_DAYS_BACK = 30;
const SEARCH_DAYS_AHEAD = 60;

/** Лист приёма на день: какой пациент к какому специалисту и во сколько придёт. Поиск ищет по соседним неделям. */
export const AppointmentsPage: React.FC = () => {
    const today = clinicToday();
    const [searchParams] = useSearchParams();
    const [day, setDay] = useState(() => {
        const requested = searchParams.get('day');
        return requested && DAY_PATTERN.test(requested) && !Number.isNaN(Date.parse(requested)) ? requested : today;
    });
    const [doctorId, setDoctorId] = useState('');
    const [query, setQuery] = useState('');
    const [showCancelled, setShowCancelled] = useState(false);
    const [version, setVersion] = useState(0);
    const [busyId, setBusyId] = useState<number | null>(null);
    const [manualOpen, setManualOpen] = useState(false);
    const [editing, setEditing] = useState<IAppointment | null>(null);
    const [matches, setMatches] = useState<IWaitlistEntry[]>([]);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const search = useDebouncedValue(query.trim(), 300);
    const searching = query.trim() !== '';
    const searchDigits = search.replace(/\D/g, '');
    const doctor = doctorId ? Number(doctorId) : undefined;
    const from = searching ? addDays(today, -SEARCH_DAYS_BACK) : day;
    const to = searching ? addDays(today, SEARCH_DAYS_AHEAD) : day;

    const doctors = useDoctorNames();
    const appointments = useAsyncData(`admin-appointments:${from}:${to}:${doctorId}:${searchDigits}:${version}`, () =>
        bookingAdminApi.getAppointments({ from, to, doctorId: doctor, phone: searchDigits || undefined }),
    );
    const shifts = useAsyncData(`admin-agenda-shifts:${day}:${doctorId}:${version}`, () => bookingAdminApi.getShifts(day, day, doctor));

    const found = useMemo(() => {
        const needle = search.toLowerCase();
        return (appointments.data ?? [])
            .filter((item) => (showCancelled || item.status !== 'Cancelled') && (searchDigits !== '' || item.patientName.toLowerCase().includes(needle)))
            .sort((a, b) => a.startAt.localeCompare(b.startAt))
            .map((appointment) => ({ kind: 'appointment' as const, appointment }));
    }, [appointments.data, search, searchDigits, showCancelled]);

    const cards = useMemo(
        () =>
            shifts.data && appointments.data
                ? buildDayAgenda(shifts.data, appointments.data, clinicNow(), showCancelled, (id, fallback) => doctors.names.get(id) ?? fallback)
                : null,
        [shifts.data, appointments.data, showCancelled, doctors.names],
    );

    const reload = () => setVersion((value) => value + 1);
    const pickDay = (value: string) => {
        setQuery('');
        setDay(value);
    };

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
                text: `Запись ${item.patientName} отменена.${result.waitlistMatches.length ? ' Освободившееся время подходит людям из брони, список ниже.' : ''}`,
            });
            reload();
        } catch (error) {
            setMessage({ type: 'error', text: getApiErrorMessage(error) });
        } finally {
            setBusyId(null);
        }
    };

    const remove = async (item: IAppointment) => {
        if (!window.confirm(`Удалить отменённую запись ${item.patientName} на ${formatDayMonth(datePart(item.startAt))}, ${timePart(item.startAt)}? Она исчезнет из списка, отменить это нельзя.`)) return;
        setBusyId(item.id);
        try {
            await bookingAdminApi.deleteAppointment(item.id);
            setMessage({ type: 'success', text: `Отменённая запись ${item.patientName} удалена.` });
            reload();
        } catch (error) {
            setMessage({ type: 'error', text: getApiErrorMessage(error) });
        } finally {
            setBusyId(null);
        }
    };

    const actions = { busyId, onEdit: setEditing, onCancel: cancel, onConfirm: confirm, onDelete: remove };
    const error = appointments.error ?? (searching ? undefined : shifts.error);
    const loading = searching ? !appointments.data : !cards;
    const stale = appointments.isLoading || (!searching && shifts.isLoading);

    return (
        <>
            <PageHeader
                title="Записи"
                description="Лист приёма: кто из пациентов к какому специалисту и во сколько придёт. График работы смотрите в расписании."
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
                <div className={styles.dayNav} role="group" aria-label="День">
                    <button type="button" className={styles.dayStep} onClick={() => pickDay(addDays(day, -1))} aria-label="Предыдущий день">
                        <Icon name="arrowLeft" size={18} strokeWidth={2.2} />
                    </button>
                    <span className={styles.dayLabel} aria-live="polite">
                        {formatDayLong(day)}
                    </span>
                    <button type="button" className={styles.dayStep} onClick={() => pickDay(addDays(day, 1))} aria-label="Следующий день">
                        <Icon name="arrowRight" size={18} strokeWidth={2.2} />
                    </button>
                    {(day !== today || searching) && (
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => pickDay(today)}>
                            Сегодня
                        </button>
                    )}
                </div>
                <select className={`admin-input ${styles.filter}`} value={doctorId} onChange={(e) => setDoctorId(e.target.value)} aria-label="Специалист">
                    <option value="">Все специалисты</option>
                    {doctors.list.map((item) => (
                        <option key={item.id} value={item.id}>
                            {item.name}
                        </option>
                    ))}
                </select>
                <label className={styles.search}>
                    <Icon name="search" size={18} className={styles.searchIcon} />
                    <input
                        type="search"
                        className="admin-input"
                        placeholder="Телефон или имя пациента"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        aria-label="Поиск пациента"
                    />
                </label>
                <Checkbox checked={showCancelled} onChange={setShowCancelled}>
                    Показывать отменённые
                </Checkbox>
            </div>

            {searching && (
                <p className={styles.summary}>
                    Поиск за период с {formatDayMonth(addDays(today, -SEARCH_DAYS_BACK))} по {formatDayMonth(addDays(today, SEARCH_DAYS_AHEAD))}, выбранный день не учитывается. Найдено: {found.length}
                </p>
            )}

            {error ? (
                <div className={styles.state}>
                    <p>{getApiErrorMessage(error, 'Не удалось загрузить записи.')}</p>
                    <button type="button" className="btn btn--primary btn--sm" onClick={reload}>
                        Повторить
                    </button>
                </div>
            ) : loading ? (
                <div className={styles.state}>Загружаем записи…</div>
            ) : searching ? (
                found.length === 0 ? (
                    <div className={styles.state}>Никого не нашли. Проверьте телефон или имя.</div>
                ) : (
                    <div className={`${styles.results} ${stale ? styles.stale : ''}`}>
                        <ShiftTimeline rows={found} ariaLabel="Найденные записи" onPickDay={pickDay} {...actions} />
                    </div>
                )
            ) : cards && cards.length === 0 ? (
                <div className={styles.state}>На этот день нет ни смен, ни записей.</div>
            ) : (
                <div className={`${styles.cards} ${stale ? styles.stale : ''}`}>
                    {cards?.map((card) => <AgendaCard key={card.doctorId} card={card} {...actions} />)}
                </div>
            )}

            {editing && (
                <AppointmentEditDialog
                    appointment={editing}
                    onClose={() => setEditing(null)}
                    onSaved={(text) => {
                        setEditing(null);
                        setMessage({ type: 'success', text });
                        reload();
                    }}
                />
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
