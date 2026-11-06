import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES, SITE_SECTIONS, type ClinicInfo } from '@/shared/config';
import { formatPhoneHref } from '@/shared/lib';
import { SocialLinks } from '@/shared/ui/social-links';
import styles from './Footer.module.css';

interface IFooterProps {
    clinic: ClinicInfo;
}

const PATIENT_LINKS = [
    SITE_SECTIONS.appointment,
    SITE_SECTIONS.directions,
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

export const Footer: React.FC<IFooterProps> = ({ clinic }) => {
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
                    <p className={styles.address}>
                        {clinic.city}, {clinic.street}
                        <br />
                        {clinic.hours}
                    </p>
                    <a href={`mailto:${clinic.email}`} className={styles.link}>
                        {clinic.email}
                    </a>
                    <div className={styles.socials}>
                        <SocialLinks links={clinic.socials} inverted />
                    </div>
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
                    <h2 className={styles.heading}>Телефоны ресепшенов</h2>
                    {clinic.locations.map((location) => (
                        <div key={location.id} className={styles.location}>
                            <span className={styles.locationTitle}>
                                <span className={styles.badge}>{location.index}</span>
                                {location.title}
                            </span>
                            {location.phones.map((phone) => (
                                <a key={phone.number} href={formatPhoneHref(phone.number)} className={styles.phone}>
                                    <span className={styles.phoneKind}>{phone.kind === 'city' ? 'гор.' : 'моб.'}</span>
                                    {phone.number}
                                </a>
                            ))}
                        </div>
                    ))}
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
