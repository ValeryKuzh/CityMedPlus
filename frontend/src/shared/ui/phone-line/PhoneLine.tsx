import React from 'react';
import type { ClinicPhone, Messenger } from '@/shared/config';
import { formatPhoneHref, getMessengerLink } from '@/shared/lib';
import { BrandIcon } from '@/shared/ui/brand-icon';
import { Icon } from '@/shared/ui/icon';
import styles from './PhoneLine.module.css';

interface IPhoneLineProps {
    phone: ClinicPhone;
    /** Светлый текст для тёмного фона (подвал) */
    inverted?: boolean;
}

const MESSENGER_LABEL: Record<Messenger, string> = {
    viber: 'Viber',
    telegram: 'Telegram',
    whatsapp: 'WhatsApp',
};

/** Номер с подписью «Городской / Мобильный» и кнопками мессенджеров. */
export const PhoneLine: React.FC<IPhoneLineProps> = ({ phone, inverted = false }) => (
    <div className={`${styles.line} ${inverted ? styles.inverted : ''}`}>
        <span className={styles.kindIcon} aria-hidden="true">
            <Icon name={phone.kind === 'city' ? 'phone' : 'smartphone'} size={20} />
        </span>
        <span className={styles.body}>
            <span className={styles.kind}>{phone.kind === 'city' ? 'Городской' : 'Мобильный'}</span>
            <a href={formatPhoneHref(phone.number)} className={styles.number}>
                {phone.number}
            </a>
        </span>
        {phone.messengers && phone.messengers.length > 0 && (
            <span className={styles.messengers}>
                {phone.messengers.map((messenger) => (
                    <a
                        key={messenger}
                        href={getMessengerLink(messenger, phone.number)}
                        className={styles.messenger}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Написать в ${MESSENGER_LABEL[messenger]}`}
                        title={MESSENGER_LABEL[messenger]}
                    >
                        <BrandIcon name={messenger} size={20} />
                    </a>
                ))}
            </span>
        )}
    </div>
);
