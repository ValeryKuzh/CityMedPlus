import React, { useState } from 'react';
import styles from './Header.module.css';

interface HeaderProps {
    phones: string[];
    address: string;
    onAppointmentClick: () => void;
}

const NAV_ITEMS = [
    { label: 'Услуги', href: '#services' },
    { label: 'О центре', href: '#about' },
    { label: 'Специалисты', href: '#specialists' },
    { label: 'Новости', href: '#news' },
    { label: 'Контакты', href: '#contacts' },
];

function getMapsUrl(address: string): string {
    return `https://yandex.by/maps/?text=${encodeURIComponent(address)}`;
}

export const Header: React.FC<HeaderProps> = ({ phones, address, onAppointmentClick }) => {
    const [menuOpen, setMenuOpen] = useState(false);
    const primaryPhone = phones[0];

    return (
        <header className={styles.header}>
            <div className={styles.top}>
                <div className={styles.topInner}>
                    <a
                        href={getMapsUrl(address)}
                        className={styles.address}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Открыть на карте"
                    >
                        <span className={styles.topLabel}>Адрес</span>
                        <span className={styles.topValue}>{address}</span>
                    </a>

                    {primaryPhone && (
                        <a
                            href={`tel:${primaryPhone.replace(/[^\d+]/g, '')}`}
                            className={styles.phone}
                        >
                            <span className={styles.topLabel}>Телефон</span>
                            <span className={styles.topValue}>{primaryPhone}</span>
                        </a>
                    )}
                </div>
            </div>

            <div className={styles.main}>
                <div className={styles.mainInner}>
                    <a href="/" className={styles.logo}>
                        <img src="/logo.png" alt="СитиМедПлюс" className={styles.logoImg} />
                        <div className={styles.logoText}>
                            <span className={styles.logoName}>СитиМедПлюс</span>
                            <span className={styles.logoTagline}>Медицинский центр</span>
                        </div>
                    </a>

                    <nav className={`${styles.nav} ${menuOpen ? styles.navOpen : ''}`}>
                        {NAV_ITEMS.map((item) => (
                            <a
                                key={item.href}
                                href={item.href}
                                className={styles.navLink}
                                onClick={() => setMenuOpen(false)}
                            >
                                {item.label}
                            </a>
                        ))}
                    </nav>

                    <button className="btn btn--accent" onClick={onAppointmentClick} style={{ flexShrink: 0 }}>
                        Записаться на приём
                    </button>

                    <button
                        className={`${styles.burger} ${menuOpen ? styles.burgerOpen : ''}`}
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label="Меню"
                        aria-expanded={menuOpen}
                    >
                        <span />
                        <span />
                        <span />
                    </button>
                </div>
            </div>
        </header>
    );
};