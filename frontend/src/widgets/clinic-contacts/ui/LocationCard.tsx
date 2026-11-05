import React from 'react';
import type { ClinicLocation } from '@/shared/config';
import { Icon } from '@/shared/ui/icon';
import { PhoneLine } from '@/shared/ui/phone-line';
import styles from './LocationCard.module.css';

interface ILocationCardProps {
    location: ClinicLocation;
}

/** Карточка ресепшена: часы и телефоны помещения. Адрес общий — он в карточке у карты. */
export const LocationCard: React.FC<ILocationCardProps> = ({ location }) => (
    <article className={styles.card}>
        <header className={styles.head}>
            <span className={styles.badge} aria-hidden="true">
                {location.index}
            </span>
            <div>
                <span className={styles.caption}>Ресепшен</span>
                <h3 className={styles.title}>{location.title}</h3>
            </div>
        </header>

        <div className={styles.hours}>
            <Icon name="clock" size={18} />
            {location.hours}
        </div>

        <div className={styles.phones}>
            {location.phones.map((phone) => (
                <PhoneLine key={phone.number} phone={phone} />
            ))}
        </div>

        {location.note && <p className={styles.note}>{location.note}</p>}
    </article>
);
