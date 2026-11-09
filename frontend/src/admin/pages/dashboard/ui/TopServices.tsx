import React from 'react';
import { pluralize } from '@/shared/lib';
import type { IAnalyticsService } from '@/admin/features/manage-booking';
import styles from './DashboardPage.module.css';

/** Самые востребованные услуги: заявки и записи вместе. */
export const TopServices: React.FC<{ services: IAnalyticsService[] }> = ({ services }) => {
    const max = Math.max(1, ...services.map((service) => service.requests + service.appointments));

    return (
        <section className={styles.card} aria-labelledby="services-title">
            <h2 id="services-title" className={styles.cardTitle}>
                Популярные услуги
            </h2>
            {services.length === 0 ? (
                <p className={styles.empty}>За этот период по услугам ничего не оформляли.</p>
            ) : (
                <ol className={styles.services}>
                    {services.map((service) => {
                        const total = service.requests + service.appointments;
                        return (
                            <li key={service.serviceId} className={styles.service}>
                                <span className={styles.serviceTitle}>{service.serviceTitle}</span>
                                <span className={styles.serviceMeta}>
                                    {service.requests} {pluralize(service.requests, ['заявка', 'заявки', 'заявок'])}, {service.appointments}{' '}
                                    {pluralize(service.appointments, ['запись', 'записи', 'записей'])}
                                </span>
                                <span className={styles.serviceBar} aria-hidden="true">
                                    <span style={{ width: `${(total / max) * 100}%` }} />
                                </span>
                            </li>
                        );
                    })}
                </ol>
            )}
        </section>
    );
};
