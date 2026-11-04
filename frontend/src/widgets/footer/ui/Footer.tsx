import React from 'react';
import { Link } from 'react-router-dom';
import type { ContactInfo } from '@/shared/types';
import { ROUTES, SITE_SECTIONS } from '@/shared/config';
import { formatPhoneHref, getMapsUrl } from '@/shared/lib';
import styles from './Footer.module.css';

interface IFooterProps {
    contact: ContactInfo;
}

const PATIENT_LINKS = [
    SITE_SECTIONS.appointment,
    SITE_SECTIONS.services,
    SITE_SECTIONS.doctors,
    SITE_SECTIONS.prices,
    SITE_SECTIONS.analyses,
];

const CENTER_LINKS = [
    SITE_SECTIONS.about,
    SITE_SECTIONS.insurance,
    SITE_SECTIONS.news,
    SITE_SECTIONS.contacts,
];

export const Footer: React.FC<IFooterProps> = ({ contact }) => {
    const year = new Date().getFullYear();

    return (
        <footer className={styles.footer}>
            <div className={`container ${styles.grid}`}>
                <div className={styles.brand}>
                    <Link to={ROUTES.home} className={styles.logo}>
                        <img src="/icon.svg" alt="" className={styles.logoImg} />
                        <span className={styles.logoName}>
                            СитиМед<span className={styles.logoPlus}>Плюс</span>
                        </span>
                    </Link>
                    <p className={styles.tagline}>
                        Медицинский центр для всей семьи: консультации, диагностика и лечение в одном месте.
                    </p>
                </div>

                <nav className={styles.col} aria-label="Пациентам">
                    <h2 className={styles.heading}>Пациентам</h2>
                    {PATIENT_LINKS.map((link) => (
                        <Link key={link.id} to={link.path} className={styles.link}>
                            {link.title}
                        </Link>
                    ))}
                </nav>

                <nav className={styles.col} aria-label="О центре">
                    <h2 className={styles.heading}>Центр</h2>
                    {CENTER_LINKS.map((link) => (
                        <Link key={link.id} to={link.path} className={styles.link}>
                            {link.title}
                        </Link>
                    ))}
                </nav>

                <div className={styles.col}>
                    <h2 className={styles.heading}>Контакты</h2>
                    {contact.phones.map((phone) => (
                        <a key={phone} href={formatPhoneHref(phone)} className={styles.phone}>
                            {phone}
                        </a>
                    ))}
                    <a
                        href={getMapsUrl(contact.address)}
                        className={styles.link}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        {contact.address}
                    </a>
                    {contact.email && (
                        <a href={`mailto:${contact.email}`} className={styles.link}>
                            {contact.email}
                        </a>
                    )}
                    {contact.workingHours && <p className={styles.muted}>{contact.workingHours}</p>}
                </div>
            </div>

            <div className={styles.legal}>
                <div className={`container ${styles.legalInner}`}>
                    <p>© {year} СитиМедПлюс. Все права защищены.</p>
                    <p>Цены на сайте носят справочный характер и не являются публичной офертой.</p>
                </div>
            </div>
        </footer>
    );
};
