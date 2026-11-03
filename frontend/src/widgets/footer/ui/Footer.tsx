import React from 'react';
import type { ContactInfo } from '@/shared/types';
import styles from './Footer.module.css';

interface FooterProps {
    contact: ContactInfo;
}

const FOOTER_LINKS = [
    { label: 'О центре', href: '#about' },
    { label: 'Специалисты', href: '#specialists' },
    { label: 'Услуги', href: '#services' },
    { label: 'Контакты', href: '#contacts' },
];

function getMapsUrl(address: string): string {
    return `https://yandex.by/maps/?text=${encodeURIComponent(address)}`;
}

export const Footer: React.FC<FooterProps> = ({ contact }) => {
    const year = new Date().getFullYear();

    return (
        <footer className={styles.footer}>
            <div className={styles.body}>
                <div className={styles.grid}>
                    <section className={`${styles.col}`} aria-label="О клинике">
                        <img src="/icon.svg" alt="" className={styles.logo} />
                        <p className={styles.name}>СитиМедПлюс</p>
                        <p className={styles.tagline}>Медицинский центр</p>
                    </section>

                    <section className={styles.col}>
                        <h2 className={styles.heading}>Разделы</h2>
                        <nav className={styles.links} aria-label="Разделы сайта">
                            {FOOTER_LINKS.map((link) => (
                                <a key={link.href} href={link.href} className={styles.link}>
                                    {link.label}
                                </a>
                            ))}
                        </nav>
                    </section>

                    <section className={styles.col}>
                        <h2 className={styles.heading}>Контакты</h2>
                        <dl className={styles.details}>
                            <div className={styles.field}>
                                <dt className={styles.fieldLabel}>Адрес</dt>
                                <dd className={styles.fieldValue}>
                                    <a
                                        href={getMapsUrl(contact.address)}
                                        className={styles.fieldLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        {contact.address}
                                    </a>
                                </dd>
                            </div>

                            {contact.phones.length > 0 && (
                                <div className={styles.field}>
                                    <dt className={styles.fieldLabel}>Телефоны</dt>
                                    <dd className={`${styles.fieldValue} ${styles.phonesValue}`}>
                                        {contact.phones.map((phone) => (
                                            <a
                                                key={phone}
                                                href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                                                className={`${styles.fieldLink} ${styles.phoneLink}`}
                                            >
                                                {phone}
                                            </a>
                                        ))}
                                    </dd>
                                </div>
                            )}

                            {contact.email && (
                                <div className={styles.field}>
                                    <dt className={styles.fieldLabel}>Email</dt>
                                    <dd className={styles.fieldValue}>
                                        <a href={`mailto:${contact.email}`} className={styles.fieldLink}>
                                            {contact.email}
                                        </a>
                                    </dd>
                                </div>
                            )}

                            {contact.workingHours && (
                                <div className={styles.field}>
                                    <dt className={styles.fieldLabel}>Режим работы</dt>
                                    <dd className={styles.fieldValue}>{contact.workingHours}</dd>
                                </div>
                            )}
                        </dl>
                    </section>
                </div>
            </div>

            <div className={styles.legal}>
                <div className={styles.legalInner}>
                    <p>© {year} СитиМедПлюс. Все права защищены.</p>
                    <p className={styles.disclaimer}>
                        Цены, указанные на сайте, приведены как справочная информация и не являются публичной офертой.
                    </p>
                </div>
            </div>
        </footer>
    );
};