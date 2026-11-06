import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ROUTES, SITE_SECTIONS, type ClinicInfo } from '@/shared/config';
import { Icon } from '@/shared/ui/icon';
import { PhonesMenu } from './PhonesMenu';
import styles from './Header.module.css';

interface IHeaderProps {
    clinic: ClinicInfo;
}

const NAV_ITEMS = [
    SITE_SECTIONS.directions,
    SITE_SECTIONS.doctors,
    SITE_SECTIONS.prices,
    SITE_SECTIONS.news,
    SITE_SECTIONS.about,
    SITE_SECTIONS.contacts,
];

export const Header: React.FC<IHeaderProps> = ({ clinic }) => {
    const [menuOpen, setMenuOpen] = useState(false);
    const closeMenu = () => setMenuOpen(false);
    // На главной подсвечиваем пункт меню той секции, до которой долистали
    const { pathname } = useLocation();
    // /directions/analizy — это пункт «Анализы», а не «Направления»: точное совпадение важнее префикса
    const hasExactItem = NAV_ITEMS.some((item) => item.path === pathname);
    const rooms = clinic.locations.map((location) => location.shortTitle.replace('пом. ', '')).join(' и ');

    return (
        <header className={styles.header}>
            <div className={styles.top}>
                <div className={`container ${styles.topInner}`}>
                    <Link to={ROUTES.contacts} className={styles.topItem} title="Как нас найти">
                        <Icon name="mapPin" size={19} />
                        <span>
                            <span className={styles.city}>{clinic.city}, </span>
                            {clinic.street}
                            <span className={styles.rooms}> · пом. {rooms}</span>
                        </span>
                    </Link>
                    <span className={`${styles.topItem} ${styles.hours}`}>
                        <Icon name="clock" size={19} />
                        <span>{clinic.hours}</span>
                    </span>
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
                                className={({ isActive }) =>
                                    `${styles.navLink} ${isActive && (!hasExactItem || item.path === pathname) ? styles.navLinkActive : ''}`
                                }
                            >
                                {item.title}
                            </NavLink>
                        ))}
                        <Link to={ROUTES.appointment} className={`btn btn--accent ${styles.navCta}`}>
                            Записаться на приём
                        </Link>
                    </nav>

                    <div className={styles.actions}>
                        <PhonesMenu locations={clinic.locations} />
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
