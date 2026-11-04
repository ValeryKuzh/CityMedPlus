import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { DoctorPhoto, doctorApi, getDoctorFullName, isNotFoundError } from '@/entities/doctor';
import { CLINIC_CONTACT, ROUTES } from '@/shared/config';
import { formatPhoneHref, pluralize, useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import styles from './DoctorDetailsPage.module.css';

export const DoctorDetailsPage: React.FC = () => {
    const { id } = useParams();
    const doctorId = Number(id);
    const isValidId = Number.isInteger(doctorId) && doctorId > 0;

    const { data, error, isLoading, retry } = useAsyncData(`doctor:${doctorId}`, () =>
        isValidId ? doctorApi.getDoctorById(doctorId) : Promise.reject({ status: 404 }),
    );
    // Пока грузится другой врач, не показываем предыдущего
    const doctor = data && data.id === doctorId ? data : undefined;
    const primaryPhone = CLINIC_CONTACT.phones[0];

    const backLink = (
        <Link to={ROUTES.doctors} className={styles.back}>
            <Icon name="arrowLeft" size={18} strokeWidth={2.2} />
            Все специалисты
        </Link>
    );

    if (error) {
        const notFound = isNotFoundError(error);
        return (
            <div className={`container ${styles.page}`}>
                {backLink}
                <div className={styles.state}>
                    <h1 className={styles.stateTitle}>{notFound ? 'Врач не найден' : 'Не удалось загрузить данные'}</h1>
                    <p className={styles.stateText}>
                        {notFound
                            ? 'Возможно, специалист больше не ведёт приём. Посмотрите других врачей центра.'
                            : 'Проверьте подключение к интернету и попробуйте ещё раз.'}
                    </p>
                    {notFound ? (
                        <Link to={ROUTES.doctors} className="btn btn--primary btn--sm">
                            К каталогу врачей
                        </Link>
                    ) : (
                        <button type="button" className="btn btn--primary btn--sm" onClick={retry}>
                            Повторить
                        </button>
                    )}
                </div>
            </div>
        );
    }

    if (!doctor || isLoading) {
        return (
            <div className={`container ${styles.page}`} aria-busy="true">
                {backLink}
                <div className={styles.layout}>
                    <div className={`${styles.skeleton} ${styles.skeletonPhoto}`} />
                    <div className={styles.info}>
                        <div className={`${styles.skeleton} ${styles.skeletonLine}`} style={{ width: '30%' }} />
                        <div className={`${styles.skeleton} ${styles.skeletonTitle}`} />
                        <div className={`${styles.skeleton} ${styles.skeletonLine}`} style={{ width: '60%' }} />
                        <div className={`${styles.skeleton} ${styles.skeletonBlock}`} />
                    </div>
                </div>
            </div>
        );
    }

    const experience = `${doctor.experienceYears} ${pluralize(doctor.experienceYears, ['год', 'года', 'лет'])}`;

    return (
        <div className={`container ${styles.page}`}>
            {backLink}

            <article className={styles.layout}>
                <div className={styles.photoWrap}>
                    <DoctorPhoto doctor={doctor} className={styles.photo} eager />
                </div>

                <div className={styles.info}>
                    <span className={styles.position}>{doctor.position}</span>
                    <h1 className={styles.name}>{getDoctorFullName(doctor)}</h1>

                    <dl className={styles.facts}>
                        <div className={styles.fact}>
                            <dt>Стаж</dt>
                            <dd>{experience}</dd>
                        </div>
                        <div className={styles.fact}>
                            <dt>Практикует с</dt>
                            <dd>{doctor.careerStartYear} г.</dd>
                        </div>
                        {doctor.qualification && (
                            <div className={`${styles.fact} ${styles.factAccent}`}>
                                <dt>
                                    <Icon name="award" size={16} />
                                    Категория
                                </dt>
                                <dd>{doctor.qualification}</dd>
                            </div>
                        )}
                    </dl>

                    {doctor.specialties.length > 0 && (
                        <section className={styles.block}>
                            <h2 className={styles.blockTitle}>Специализация</h2>
                            <ul className={styles.specialties}>
                                {doctor.specialties.map((specialty) => (
                                    <li key={specialty.id}>
                                        <Link to={`${ROUTES.doctors}?specialty=${specialty.id}`} className={styles.specialty}>
                                            {specialty.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    {doctor.description && (
                        <section className={styles.block}>
                            <h2 className={styles.blockTitle}>О враче</h2>
                            <p className={styles.description}>{doctor.description}</p>
                        </section>
                    )}

                    <div className={styles.booking}>
                        <div>
                            <strong className={styles.bookingTitle}>Записаться к врачу</strong>
                            <p className={styles.bookingText}>Администратор перезвонит и подберёт удобное время.</p>
                        </div>
                        <div className={styles.bookingActions}>
                            <Link to={`${ROUTES.appointment}?doctorId=${doctor.id}`} className="btn btn--accent">
                                Записаться
                                <Icon name="arrowRight" />
                            </Link>
                            {primaryPhone && (
                                <a href={formatPhoneHref(primaryPhone)} className="btn btn--ghost">
                                    <Icon name="phone" />
                                    {primaryPhone}
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            </article>
        </div>
    );
};
