import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getMainPhone, useClinic } from '@/entities/clinic';
import { catalogApi, searchServices } from '@/entities/catalog';
import { doctorApi, getDoctorFullName } from '@/entities/doctor';
import { BookableServiceRow } from '@/features/book-service';
import { ROUTES, SITE_SECTIONS } from '@/shared/config';
import { formatPhoneHref, pluralize, useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { PageIntro } from '@/shared/ui/page-intro';
import { SearchInput } from '@/shared/ui/search-input';
import styles from './AppointmentPage.module.css';

const HOW_TO = ['Нажмите «Записаться» у нужной услуги', 'Позвоните или оставьте заявку с удобными датами', 'Администратор согласует время и запишет вас'];

/**
 * Запись в виде прайса: услуги, на которые принимаем заявки с сайта; способы записи раскрываются прямо в строке.
 * ?serviceId=… — сразу открыть услугу; ?doctorId=… — пришли со страницы специалиста: только его услуги и он сам.
 */
export const AppointmentPage: React.FC = () => {
    const mainPhone = getMainPhone(useClinic());
    const [params, setParams] = useSearchParams();
    const serviceId = Number(params.get('serviceId')) || null;
    const doctorId = Number(params.get('doctorId')) || undefined;

    const [query, setQuery] = useState('');
    const [directionId, setDirectionId] = useState<number | null>(null);

    const priceList = useAsyncData('catalog-price-list', () => catalogApi.getPriceList());
    const doctor = useAsyncData(`appointment-doctor:${doctorId ?? 'any'}`, () =>
        doctorId ? doctorApi.getDoctorById(doctorId).catch(() => null) : Promise.resolve(null),
    );

    // Только услуги, которые можно заказать через сайт; пришли со страницы специалиста — только его направления
    const bookable = useMemo(() => {
        const specialtyIds = doctor.data ? new Set(doctor.data.specialties.map((specialty) => specialty.id)) : null;
        return (priceList.data ?? [])
            .filter((group) => !specialtyIds || (group.specialtyId != null && specialtyIds.has(group.specialtyId)))
            .map((group) => ({ ...group, services: group.services.filter((service) => service.isOnlineBookable && service.durationMinutes) }))
            .filter((group) => group.services.length > 0);
    }, [priceList.data, doctor.data]);

    const groups = useMemo(
        () =>
            bookable
                .filter((group) => directionId === null || group.directionId === directionId)
                .map((group) => ({ ...group, services: searchServices(group.services, query) }))
                .filter((group) => group.services.length > 0),
        [bookable, directionId, query],
    );

    const total = groups.reduce((sum, group) => sum + group.services.length, 0);
    const filtered = query.trim().length > 0 || directionId !== null;

    // Единственная услуга (например, у специалиста одна консультация) — раскрываем сразу
    const singleId = bookable.length === 1 && bookable[0].services.length === 1 ? bookable[0].services[0].id : null;
    const openId = serviceId ?? singleId;

    const setOpen = (id: number | null) => {
        const next: Record<string, string> = {};
        if (id) next.serviceId = String(id);
        if (doctorId) next.doctorId = String(doctorId);
        setParams(next, { replace: true });
    };

    // Пришли по ссылке «Записаться» с конкретной услугой — прокручиваем к ней
    const loaded = Boolean(priceList.data);
    useEffect(() => {
        if (loaded && serviceId) {
            document.getElementById(`service-${serviceId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        // Только при первой загрузке прайса
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loaded]);

    return (
        <>
            <PageIntro
                title={SITE_SECTIONS.appointment.title}
                lead="Выберите услугу и позвоните или оставьте заявку с удобными датами. Администратор согласует время и запишет вас."
                icon={<Icon name="calendar" size={30} />}
                aside={
                    <a href={formatPhoneHref(mainPhone.number)} className="btn btn--ghost">
                        <Icon name="phone" />
                        {mainPhone.number}
                    </a>
                }
            />

            <div className={`container ${styles.body}`}>
                <ol className={styles.howto}>
                    {HOW_TO.map((step, index) => (
                        <li key={step} className={styles.howtoStep}>
                            <span className={styles.howtoNumber}>{index + 1}</span>
                            {step}
                        </li>
                    ))}
                </ol>

                {doctor.data && (
                    <p className={styles.doctorBanner}>
                        <Icon name="doctor" size={18} />
                        <span>
                            Запись к специалисту: <strong>{getDoctorFullName(doctor.data)}</strong>
                        </span>
                        <button type="button" className={styles.link} onClick={() => setParams(serviceId ? { serviceId: String(serviceId) } : {}, { replace: true })}>
                            показать все услуги
                        </button>
                    </p>
                )}

                <div className={styles.toolbar}>
                    <SearchInput value={query} onChange={setQuery} placeholder="Например: консультация кардиолога, УЗИ" label="Поиск услуги" />
                    {bookable.length > 1 && (
                        <div className={styles.chips} role="group" aria-label="Направление">
                            <button
                                type="button"
                                className={`${styles.chip} ${directionId === null ? styles.chipActive : ''}`}
                                aria-pressed={directionId === null}
                                onClick={() => setDirectionId(null)}
                            >
                                Все
                            </button>
                            {bookable.map((group) => (
                                <button
                                    key={group.directionId}
                                    type="button"
                                    className={`${styles.chip} ${directionId === group.directionId ? styles.chipActive : ''}`}
                                    aria-pressed={directionId === group.directionId}
                                    onClick={() => setDirectionId(group.directionId)}
                                >
                                    {group.title}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {priceList.error ? (
                    <div className={styles.state}>
                        <p>Не удалось загрузить услуги. Проверьте подключение или запишитесь по телефону.</p>
                        <button type="button" className="btn btn--primary btn--sm" onClick={priceList.retry}>
                            Повторить
                        </button>
                    </div>
                ) : !priceList.data || (doctorId && doctor.isLoading) ? (
                    <div className={styles.skeleton} aria-hidden="true" />
                ) : groups.length === 0 ? (
                    <div className={styles.state}>
                        <p>
                            {filtered
                                ? 'Ничего не нашли — попробуйте изменить запрос.'
                                : 'Заявки на эти услуги с сайта пока не принимаем. Позвоните нам, и администратор запишет вас.'}
                        </p>
                        {filtered && (
                            <button
                                type="button"
                                className="btn btn--ghost btn--sm"
                                onClick={() => {
                                    setQuery('');
                                    setDirectionId(null);
                                }}
                            >
                                Сбросить
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        {filtered && (
                            <p className={styles.summary} aria-live="polite">
                                Найдено: <strong>{total} {pluralize(total, ['услуга', 'услуги', 'услуг'])}</strong>
                            </p>
                        )}
                        <div className={styles.groups}>
                            {groups.map((group) => (
                                <section key={group.directionId} className={styles.group} aria-labelledby={`book-${group.directionId}`}>
                                    <header className={styles.groupHead}>
                                        <h2 id={`book-${group.directionId}`} className={styles.groupTitle}>
                                            {group.title}
                                        </h2>
                                        <Link to={`${ROUTES.directions}/${group.slug}`} className={styles.groupLink}>
                                            О направлении
                                            <Icon name="arrowRight" size={16} strokeWidth={2.2} />
                                        </Link>
                                    </header>
                                    <ul className={styles.list}>
                                        {group.services.map((service) => (
                                            <BookableServiceRow
                                                key={service.id}
                                                service={service}
                                                doctorId={doctorId}
                                                open={openId === service.id}
                                                onToggle={(open) => setOpen(open ? service.id : null)}
                                            />
                                        ))}
                                    </ul>
                                </section>
                            ))}
                        </div>
                    </>
                )}

                <p className={styles.disclaimer}>
                    Нет нужной услуги? Анализы и часть процедур записываем только по телефону:{' '}
                    <a href={formatPhoneHref(mainPhone.number)}>{mainPhone.number}</a>. Полный прайс — в разделе{' '}
                    <Link to={ROUTES.prices}>«{SITE_SECTIONS.prices.title}»</Link>.
                </p>
            </div>
        </>
    );
};
