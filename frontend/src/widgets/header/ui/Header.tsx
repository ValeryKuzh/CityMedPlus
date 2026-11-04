import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import type { ContactInfo } from '@/shared/types';
import { ROUTES, SITE_SECTIONS } from '@/shared/config';
import { formatPhoneHref, getMapsUrl } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import styles from './Header.module.css';

interface IHeaderProps {
    contact: ContactInfo;
}

const NAV_ITEMS = [
    SITE_SECTIONS.services,
    SITE_SECTIONS.doctors,
    SITE_SECTIONS.prices,
    SITE_SECTIONS.analyses,
    SITE_SECTIONS.about,
    SITE_SECTIONS.contacts,
];

export const Header: React.FC<IHeaderProps> = ({ contact }) => {
    const [menuOpen, setMenuOpen] = useState(false);
    const primaryPhone = contact.phones[0];
    const closeMenu = () => setMenuOpen(false);

    return (
        <header className={styles.header}>
            <div className={styles.top}>
                <div className={`container ${styles.topInner}`}>
                    <a
                        href={getMapsUrl(contact.address)}
                        className={styles.topItem}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <Icon name="mapPin" size={16} />
                        {contact.address}
                    </a>
                    {contact.workingHours && (
                        <span className={`${styles.topItem} ${styles.hours}`}>
                            <Icon name="clock" size={16} />
                            {contact.workingHours}
                        </span>
                    )}
                </div>
            </div>

            <div className={styles.main}>
                <div className={`container ${styles.mainInner}`}>
                    <Link to={ROUTES.home} className={styles.logo} aria-label="СитиМедПлюс — на главную">
                        <img src="/icon.svg" alt="" className={styles.logoImg} />
                        <span className={styles.logoText}>
                            <span className={styles.logoName}>
                                СитиМед<span className={styles.logoPlus}>Плюс</span>
                            </span>
                            <span className={styles.logoTagline}>медицинский центр</span>
                        </span>
                    </Link>

                    <nav className={`${styles.nav} ${menuOpen ? styles.navOpen : ''}`} aria-label="Основная навигация" onClick={closeMenu}>
                        {NAV_ITEMS.map((item) => (
                            <NavLink
                                key={item.id}
                                to={item.path}
                                className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
                            >
                                {item.title}
                            </NavLink>
                        ))}
                        <Link to={ROUTES.appointment} className={`btn btn--accent ${styles.navCta}`}>
                            Записаться на приём
                        </Link>
                    </nav>

                    <div className={styles.actions}>
                        {primaryPhone && (
                            <a href={formatPhoneHref(primaryPhone)} className={styles.phone}>
                                <span className={styles.phoneIcon}>
                                    <Icon name="phone" size={18} />
                                </span>
                                <span className={styles.phoneText}>{primaryPhone}</span>
                            </a>
                        )}
                        <Link to={ROUTES.appointment} className={`btn btn--accent btn--sm ${styles.cta}`}>
                            Записаться
                        </Link>
                        <button
                            type="button"
                            className={`${styles.burger} ${menuOpen ? styles.burgerOpen : ''}`}
                            onClick={() => setMenuOpen((open) => !open)}
                            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
                            aria-expanded={menuOpen}
                        >
                            <span />
                            <span />
                            <span />
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};
