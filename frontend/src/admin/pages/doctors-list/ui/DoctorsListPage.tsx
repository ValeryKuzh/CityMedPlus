import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { DoctorPhoto, getDoctorFullName, type IDoctorSummary } from '@/entities/doctor';
import { ENV } from '@/shared/config';
import { pluralize, useAsyncData, useDebouncedValue } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { doctorsAdminApi, doctorToFormValues, formValuesToRequest } from '@/admin/features/manage-doctors';
import { useDoctorRooms } from '@/admin/features/manage-booking';
import { getApiErrorMessage } from '@/admin/shared/lib';
import { PageHeader } from '@/admin/shared/ui/page-header';
import styles from './DoctorsListPage.module.css';

type StatusFilter = 'all' | 'active' | 'hidden';

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
    { value: 'all', label: 'Все' },
    { value: 'active', label: 'На сайте' },
    { value: 'hidden', label: 'Скрытые' },
];

export const DoctorsListPage: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState<StatusFilter>('all');
    const [busyId, setBusyId] = useState<number | null>(null);
    // Сообщение после сохранения приходит со страницы правки через state навигации
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(() => {
        const text = (location.state as { message?: string } | null)?.message;
        return text ? { type: 'success', text } : null;
    });

    // Кабинеты — из Booking API; если он недоступен, список специалистов показывается без них
    const doctorRooms = useDoctorRooms();
    const debouncedSearch = useDebouncedValue(search.trim(), 300);
    const doctors = useAsyncData(`admin-doctors:${debouncedSearch}`, () => doctorsAdminApi.getAll(debouncedSearch));

    const visible = useMemo(() => {
        const list = doctors.data ?? [];
        if (status === 'active') return list.filter((doctor) => doctor.isActive);
        if (status === 'hidden') return list.filter((doctor) => !doctor.isActive);
        return list;
    }, [doctors.data, status]);

    const counts = useMemo(() => {
        const list = doctors.data ?? [];
        const active = list.filter((doctor) => doctor.isActive).length;
        return { all: list.length, active, hidden: list.length - active };
    }, [doctors.data]);

    const hide = async (doctor: IDoctorSummary) => {
        const name = getDoctorFullName(doctor);
        if (!window.confirm(`Скрыть специалиста «${name}» с сайта? Вернуть можно в любой момент.`)) return;

        setBusyId(doctor.id);
        try {
            await doctorsAdminApi.hide(doctor.id);
            setMessage({ type: 'success', text: `${name} скрыт с сайта.` });
            doctors.retry();
        } catch (error) {
            setMessage({ type: 'error', text: getApiErrorMessage(error) });
        } finally {
            setBusyId(null);
        }
    };

    const remove = async (doctor: IDoctorSummary) => {
        const name = getDoctorFullName(doctor);
        if (!window.confirm(`Удалить «${name}» навсегда? Карточка и фото удалятся, отменить это нельзя.

Чтобы временно убрать специалиста с сайта, нажмите «Скрыть».`)) return;

        setBusyId(doctor.id);
        try {
            await doctorsAdminApi.deletePermanently(doctor.id);
            setMessage({ type: 'success', text: `${name}: карточка удалена.` });
            doctors.retry();
        } catch (error) {
            setMessage({ type: 'error', text: getApiErrorMessage(error) });
        } finally {
            setBusyId(null);
        }
    };

    const restore = async (doctor: IDoctorSummary) => {
        setBusyId(doctor.id);
        try {
            // PUT требует полную карточку — берём её и меняем только видимость
            const details = await doctorsAdminApi.getById(doctor.id);
            await doctorsAdminApi.update(doctor.id, formValuesToRequest({ ...doctorToFormValues(details), isActive: true }));
            setMessage({ type: 'success', text: `${getDoctorFullName(doctor)} снова на сайте.` });
            doctors.retry();
        } catch (error) {
            setMessage({ type: 'error', text: getApiErrorMessage(error) });
        } finally {
            setBusyId(null);
        }
    };

    const list = doctors.data;

    return (
        <>
            <PageHeader
                title="Специалисты"
                description="Врачи и медсёстры в каталоге на сайте. «Скрыть» убирает карточку с сайта на время, корзина — удаляет насовсем."
                actions={
                    <Link to="/doctors/new" className="btn btn--accent">
                        <Icon name="plus" strokeWidth={2.2} />
                        Добавить специалиста
                    </Link>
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

            <div className={styles.toolbar}>
                <label className={styles.search}>
                    <Icon name="search" size={18} className={styles.searchIcon} />
                    <input
                        type="search"
                        className="admin-input"
                        placeholder="Поиск по ФИО или должности"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        aria-label="Поиск специалиста"
                    />
                </label>
                <div className={styles.tabs} role="group" aria-label="Статус">
                    {STATUS_FILTERS.map((filter) => (
                        <button
                            key={filter.value}
                            type="button"
                            className={`${styles.tab} ${status === filter.value ? styles.tabActive : ''}`}
                            aria-pressed={status === filter.value}
                            onClick={() => setStatus(filter.value)}
                        >
                            {filter.label}
                            {list && <span className={styles.tabCount}>{counts[filter.value]}</span>}
                        </button>
                    ))}
                </div>
            </div>

            {doctors.error ? (
                <div className={styles.state}>
                    <p>{getApiErrorMessage(doctors.error, 'Не удалось загрузить специалистов.')}</p>
                    <button type="button" className="btn btn--primary btn--sm" onClick={doctors.retry}>
                        Повторить
                    </button>
                </div>
            ) : !list ? (
                <div className={styles.state}>Загружаем специалистов…</div>
            ) : visible.length === 0 ? (
                <div className={styles.state}>
                    {list.length === 0 && !debouncedSearch ? (
                        <>
                            <p>Специалистов пока нет.</p>
                            <Link to="/doctors/new" className="btn btn--accent btn--sm">
                                Добавить первого специалиста
                            </Link>
                        </>
                    ) : (
                        <p>Ничего не нашли — попробуйте изменить поиск или фильтр.</p>
                    )}
                </div>
            ) : (
                <div className={`${styles.table} ${doctors.isLoading ? styles.tableStale : ''}`}>
                    <div className={styles.summary}>
                        {visible.length} {pluralize(visible.length, ['специалист', 'специалиста', 'специалистов'])}
                    </div>
                    <ul className={styles.rows}>
                        {visible.map((doctor) => (
                            <li key={doctor.id} className={`${styles.row} ${doctor.isActive ? '' : styles.rowHidden}`}>
                                <DoctorPhoto doctor={doctor} className={styles.avatar} compact />
                                <button type="button" className={styles.who} onClick={() => navigate(`/doctors/${doctor.id}`)}>
                                    <span className={styles.name}>{getDoctorFullName(doctor)}</span>
                                    <span className={styles.position}>
                                        {doctor.position}
                                        {doctorRooms.byDoctor.has(doctor.id) && ` · ${doctorRooms.byDoctor.get(doctor.id)!.roomTitle}`}
                                    </span>
                                </button>
                                <span className={`${styles.status} ${doctor.isActive ? styles.statusOn : styles.statusOff}`}>
                                    {doctor.isActive ? 'На сайте' : 'Скрыт'}
                                </span>
                                <div className={styles.rowActions}>
                                    {doctor.isActive && (
                                        <a
                                            href={`${ENV.SITE_URL}/doctors/${doctor.id}`}
                                            className={styles.iconButton}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title="Открыть на сайте"
                                            aria-label={`Открыть на сайте: ${getDoctorFullName(doctor)}`}
                                        >
                                            <Icon name="arrowUpRight" size={18} strokeWidth={2.2} />
                                        </a>
                                    )}
                                    <Link to={`/doctors/${doctor.id}`} className="btn btn--ghost btn--sm">
                                        Изменить
                                    </Link>
                                    {doctor.isActive ? (
                                        <button type="button" className="btn btn--danger btn--sm" disabled={busyId === doctor.id} onClick={() => hide(doctor)}>
                                            Скрыть
                                        </button>
                                    ) : (
                                        <button type="button" className="btn btn--primary btn--sm" disabled={busyId === doctor.id} onClick={() => restore(doctor)}>
                                            Вернуть на сайт
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        className={`${styles.iconButton} ${styles.iconButtonDanger}`}
                                        disabled={busyId === doctor.id}
                                        onClick={() => remove(doctor)}
                                        title="Удалить навсегда"
                                        aria-label={`Удалить навсегда: ${getDoctorFullName(doctor)}`}
                                    >
                                        <Icon name="trash" size={18} strokeWidth={2} />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </>
    );
};
