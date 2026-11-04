import React from 'react';
import { Link } from 'react-router-dom';
import type { ContactInfo } from '@/shared/types';
import { ROUTES } from '@/shared/config';
import { formatPhoneHref } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import styles from './AppointmentCta.module.css';

interface IAppointmentCtaProps {
    contact: ContactInfo;
}

export const AppointmentCta: React.FC<IAppointmentCtaProps> = ({ contact }) => {
    const primaryPhone = contact.phones[0];

    return (
        <section className={styles.section}>
            <div className="container">
                <div className={styles.panel}>
                    <div className={styles.text}>
                        <h2 className={styles.title}>Не знаете, к какому врачу обратиться?</h2>
                        <p className={styles.lead}>
                            Позвоните или оставьте заявку — администратор подскажет нужного специалиста
                            и подберёт удобное время.
                        </p>
                    </div>
                    <div className={styles.actions}>
                        <Link to={ROUTES.appointment} className="btn btn--accent">
                            Оставить заявку
                        </Link>
                        {primaryPhone && (
                            <a href={formatPhoneHref(primaryPhone)} className="btn btn--light">
                                <Icon name="phone" />
                                {primaryPhone}
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};
