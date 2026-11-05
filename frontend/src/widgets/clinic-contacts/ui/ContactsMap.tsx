import React from 'react';
import type { ClinicInfo } from '@/shared/config';
import { getStaticMapUrl, getYandexMapUrl } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import styles from './ContactsMap.module.css';

interface IContactsMapProps {
    clinic: ClinicInfo;
}

/**
 * Статичная Яндекс.Карта с меткой (грузится всегда и быстро); клик открывает
 * полноценные Яндекс.Карты на этом месте — на телефоне это приложение.
 * Встраиваемый виджет не используем: у пользователей он не отображался.
 */
export const ContactsMap: React.FC<IContactsMapProps> = ({ clinic }) => {
    const title = `Карта: ${clinic.city}, ${clinic.street}`;

    return (
        <a
            href={getYandexMapUrl(clinic.coordinates)}
            className={styles.map}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${title} — открыть в Яндекс Картах`}
        >
            <img src={getStaticMapUrl(clinic.coordinates)} alt={title} className={styles.image} loading="lazy" />
            <span className={styles.open}>
                <Icon name="mapPin" size={18} />
                Открыть в Яндекс Картах
                <Icon name="arrowUpRight" size={16} strokeWidth={2.2} />
            </span>
        </a>
    );
};
