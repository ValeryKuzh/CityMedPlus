import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getMainPhone, useClinic } from '@/entities/clinic';
import { catalogApi, getDirectionIcon } from '@/entities/catalog';
import { BookableServiceRow } from '@/features/book-service';
import { doctorApi, DoctorPhoto, getDoctorFullName } from '@/entities/doctor';
import { ROUTES, SITE_SECTIONS } from '@/shared/config';
import { formatPhoneHref, isNotFoundError, pluralize, useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { PageIntro } from '@/shared/ui/page-intro';
import styles from './DirectionPage.module.css';

/** Страница направления: услуги с ценами и подготовкой, врачи этой специальности, запись. */
export const DirectionPage: React.FC = () => {
    const mainPhone = getMainPhone(useClinic());
    const [openId, setOpenId] = useState<number | null>(null);
    const { slug = '' } = useParams();
    const direction = useAsyncData(`catalog-direction:${slug}`, () => catalogApi.getDirectionBySlug(slug));
    const data = direction.data?.slug === slug ? direction.data : undefined;
    const specialtyId = data?.specialtyId ?? null;

    const doctors = useAsyncData(`direction-doctors:${specialtyId ?? 'none'}`, () =>
        specialtyId ? doctorApi.getDoctors({ specialtyId }) : Promise.resolve([]),
    );

    const crumbs = [{ label: SITE_SECTIONS.directions.title, to: ROUTES.directions }];

    if (direction.error) {
        const notFound = isNotFoundError(direction.error);
        return (
            <>
                <PageIntro title={notFound ? 'Направление не найдено' : 'Не удалось загрузить'} breadcrumbs={crumbs} />
                <div className={`container ${styles.body}`}>
                    <div className={styles.state}>
                        <p>
                            {notFound
                                ? 'Возможно, ссылка устарела. Посмотрите все направления центра.'
                                : 'Проверьте подключение к интернету и попробуйте ещё раз.'}
                        </p>
                        {notFound ? (
                            <Link to={ROUTES.directions} className="btn btn--primary btn--sm">
                                Все направления
                            </Link>
                        ) : (
                            <button type="button" className="btn btn--primary btn--sm" onClick={direction.retry}>
                                Повторить
                            </button>
                        )}
                    </div>
                </div>
            </>
        );
    }

    if (!data) {
        return (
            <>
                <PageIntro title="Загружаем…" breadcrumbs={crumbs} />
                <div className={`container ${styles.body}`}>
                    <div className={styles.skeleton} aria-hidden="true" />
                </div>
            </>
        );
    }

    const doctorList = doctors.data ?? [];

    return (
        <>
            <PageIntro
                title={data.title}
                lead={data.description ?? undefined}
                breadcrumbs={crumbs}
                icon={<Icon name={getDirectionIcon(data.slug)} size={30} />}
                aside={
                    <Link to={ROUTES.appointment} className="btn btn--accent">
                        Записаться на приём
                    </Link>
                }
            />

            <div className={`container ${styles.body}`}>
                <div className={styles.layout}>
                    <section className={styles.card} aria-labelledby="services-title">
                        <header className={styles.cardHead}>
                            <h2 id="services-title" className={styles.cardTitle}>
                                Услуги и цены
                            </h2>
                            <span className={styles.count}>
                                {data.services.length} {pluralize(data.services.length, ['услуга', 'услуги', 'услуг'])}
                            </span>
                        </header>
                        {data.services.length === 0 ? (
                            <p className={styles.empty}>Услуги направления скоро появятся. Уточнить можно по телефону.</p>
                        ) : (
                            <ul className={styles.list}>
                                {data.services.map((service) => (
                                    <BookableServiceRow key={service.id} service={service} open={openId === service.id} onToggle={(open) => setOpenId(open ? service.id : null)} />
                                ))}
                            </ul>
                        )}
                        <p className={styles.note}>
                            Цены носят справочный характер. Точную стоимость подтвердит администратор при записи.
                        </p>
                    </section>

                    <aside className={styles.side}>
                        {specialtyId && doctorList.length > 0 && (
                            <section className={styles.card} aria-labelledby="doctors-title">
                                <header className={styles.cardHead}>
                                    <h2 id="doctors-title" className={styles.cardTitle}>
                                        Специалисты
                                    </h2>
                                </header>
                                <ul className={styles.doctors}>
                                    {doctorList.map((doctor) => (
                                        <li key={doctor.id}>
                                            <Link to={`${ROUTES.doctors}/${doctor.id}`} className={styles.doctor}>
                                                <DoctorPhoto doctor={doctor} className={styles.doctorPhoto} compact />
                                                <span className={styles.doctorText}>
                                                    <span className={styles.doctorName}>{getDoctorFullName(doctor)}</span>
                                                    <span className={styles.doctorPosition}>{doctor.position}</span>
                                                </span>
                                                <Icon name="arrowRight" size={16} strokeWidth={2.2} className={styles.doctorArrow} />
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                                <Link to={`${ROUTES.doctors}?specialty=${specialtyId}`} className={styles.more}>
                                    Все специалисты направления
                                    <Icon name="arrowRight" size={16} strokeWidth={2.2} />
                                </Link>
                            </section>
                        )}

                        <section className={styles.cta}>
                            <h2 className={styles.ctaTitle}>Не знаете, какая услуга нужна?</h2>
                            <p className={styles.ctaText}>Позвоните — администратор подскажет и запишет к нужному специалисту.</p>
                            <a href={formatPhoneHref(mainPhone.number)} className="btn btn--light btn--sm">
                                <Icon name="phone" />
                                {mainPhone.number}
                            </a>
                            <Link to={ROUTES.appointment} className="btn btn--accent btn--sm">
                                Записаться онлайн
                            </Link>
                        </section>
                    </aside>
                </div>
            </div>
        </>
    );
};
