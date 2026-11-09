import React, { useMemo, useState } from 'react';
import { datePart, formatDayMonth, timePart, useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { bookingAdminApi, RequestBookingDialog, type IWaitlistEntry, useDoctorNames, type WaitlistStatus } from '@/admin/features/manage-booking';
import { catalogAdminApi } from '@/admin/features/manage-catalog';
import { getApiErrorMessage } from '@/admin/shared/lib';
import { PageHeader } from '@/admin/shared/ui/page-header';
import styles from './WaitlistPage.module.css';
import { WaitlistBookedRow } from './WaitlistBookedRow';
import { WaitlistRow } from './WaitlistRow';
import { WaitlistTabs } from './WaitlistTabs';

const TABS: WaitlistStatus[] = ['New', 'Reserve', 'Booked', 'Cancelled'];

const EMPTY_TEXT: Record<WaitlistStatus, string> = {
    New: 'Новых заявок нет, перезванивать некому.',
    Reserve: 'В брони никого нет.',
    Booked: 'Пока никого не записали по заявкам.',
    Cancelled: 'Закрытых заявок нет.',
};

const byCreated = (a: IWaitlistEntry, b: IWaitlistEntry) => a.createdAt.localeCompare(b.createdAt);

const byCreatedDesc = (a: IWaitlistEntry, b: IWaitlistEntry) => byCreated(b, a);

const byVisitDesc = (a: IWaitlistEntry, b: IWaitlistEntry) => (b.appointment?.startAt ?? '').localeCompare(a.appointment?.startAt ?? '') || byCreatedDesc(a, b);

const SORT: Record<WaitlistStatus, (a: IWaitlistEntry, b: IWaitlistEntry) => number> = {
    New: byCreated,
    Reserve: byCreated,
    Booked: byVisitDesc,
    Cancelled: byCreatedDesc,
};

/** Заявки пациентов с сайта: новые ждут звонка, оставленные в брони получают освободившееся время. */
export const WaitlistPage: React.FC = () => {
    const [status, setStatus] = useState<WaitlistStatus>('New');
    const [version, setVersion] = useState(0);
    const [busyId, setBusyId] = useState<number | null>(null);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [bookingEntry, setBookingEntry] = useState<IWaitlistEntry | null>(null);
    const [directionId, setDirectionId] = useState('');
    const [doctorId, setDoctorId] = useState('');
    const lists = {
        New: useAsyncData(`admin-waitlist:New:${version}`, () => bookingAdminApi.getWaitlist('New')),
        Reserve: useAsyncData(`admin-waitlist:Reserve:${version}`, () => bookingAdminApi.getWaitlist('Reserve')),
        Booked: useAsyncData(`admin-waitlist:Booked:${version}`, () => bookingAdminApi.getWaitlist('Booked')),
        Cancelled: useAsyncData(`admin-waitlist:Cancelled:${version}`, () => bookingAdminApi.getWaitlist('Cancelled')),
    };
    const entries = lists[status];
    const directions = useAsyncData('admin-waitlist-directions', () => catalogAdminApi.getDirections());
    const services = useAsyncData('admin-waitlist-services', () => catalogAdminApi.getServices());
    const doctors = useDoctorNames();

    const serviceDirection = useMemo(() => new Map((services.data ?? []).map((service) => [service.id, service.directionId])), [services.data]);
    const filtered = directionId !== '' || doctorId !== '';
    const applyFilters = (list: IWaitlistEntry[] | undefined) =>
        (list ?? []).filter(
            (entry) =>
                (!directionId || String(serviceDirection.get(entry.serviceId)) === directionId) &&
                (!doctorId || entry.doctorId == null || String(entry.doctorId) === doctorId),
        );
    const visible = applyFilters(entries.data).sort(SORT[status]);
    const counts = Object.fromEntries(TABS.filter((tab) => lists[tab].data).map((tab) => [tab, applyFilters(lists[tab].data).length]));

    const resetFilters = () => {
        setDirectionId('');
        setDoctorId('');
    };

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

    const remove = (entry: IWaitlistEntry) => {
        if (!window.confirm(`Удалить заявку ${entry.patientName} на «${entry.serviceTitle}»? Она исчезнет из списка, отменить это нельзя.`)) return;
        void act(entry, () => bookingAdminApi.deleteWaitlistEntry(entry.id), `Заявка ${entry.patientName} удалена.`);
    };

    return (
        <>
            <PageHeader
                title="Заявки"
                description="Заявки пациентов с сайта. Перезвоните и запишите или оставьте в брони до появления свободного времени."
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

            <div className={styles.toolbar}>
                <select className={`admin-input ${styles.filter}`} value={directionId} onChange={(e) => setDirectionId(e.target.value)} aria-label="Направление">
                    <option value="">Все направления</option>
                    {(directions.data ?? []).map((direction) => (
                        <option key={direction.id} value={direction.id}>
                            {direction.title}
                        </option>
                    ))}
                </select>
                <select className={`admin-input ${styles.filter}`} value={doctorId} onChange={(e) => setDoctorId(e.target.value)} aria-label="Специалист">
                    <option value="">Все специалисты</option>
                    {doctors.list.map((doctor) => (
                        <option key={doctor.id} value={doctor.id}>
                            {doctor.name}
                        </option>
                    ))}
                </select>
            </div>

            <WaitlistTabs tabs={TABS} active={status} counts={counts} onChange={setStatus} />

            {entries.error ? (
                <div className={styles.state}>{getApiErrorMessage(entries.error, 'Не удалось загрузить заявки.')}</div>
            ) : !entries.data ? (
                <div className={styles.state}>Загружаем…</div>
            ) : visible.length === 0 ? (
                <div className={styles.state}>
                    {filtered ? (
                        <>
                            <span>По выбранным фильтрам заявок нет.</span>
                            <button type="button" className="btn btn--ghost btn--sm" onClick={resetFilters}>
                                Сбросить фильтры
                            </button>
                        </>
                    ) : (
                        EMPTY_TEXT[status]
                    )}
                </div>
            ) : (
                <ul className={`${styles.rows} ${entries.isLoading ? styles.stale : ''}`}>
                    {visible.map((entry) =>
                        entry.status === 'Booked' ? (
                            <WaitlistBookedRow key={entry.id} entry={entry} busy={busyId === entry.id} onDelete={() => remove(entry)} />
                        ) : (
                            <WaitlistRow
                                key={entry.id}
                                entry={entry}
                                busy={busyId === entry.id}
                                onStatus={(next, success) => act(entry, () => bookingAdminApi.setWaitlistStatus(entry.id, next), success)}
                                onBookOther={() => setBookingEntry(entry)}
                                onDelete={() => remove(entry)}
                                onBook={(slot) =>
                                    window.confirm(
                                        `Записать ${entry.patientName} на ${formatDayMonth(datePart(slot.startAt))}, ${timePart(slot.startAt)} к ${slot.doctorName}? Сначала договоритесь с пациентом по телефону.`,
                                    ) &&
                                    act(
                                        entry,
                                        () => bookingAdminApi.bookFromWaitlist(entry.id, slot.doctorId, slot.startAt),
                                        `${entry.patientName} записан(а) на ${formatDayMonth(datePart(slot.startAt))}, ${timePart(slot.startAt)}.`,
                                    )
                                }
                            />
                        ),
                    )}
                </ul>
            )}

            {bookingEntry && (
                <RequestBookingDialog
                    entry={bookingEntry}
                    onClose={() => setBookingEntry(null)}
                    onBooked={(text) => {
                        setBookingEntry(null);
                        setMessage({ type: 'success', text });
                        setVersion((value) => value + 1);
                    }}
                />
            )}
        </>
    );
};
