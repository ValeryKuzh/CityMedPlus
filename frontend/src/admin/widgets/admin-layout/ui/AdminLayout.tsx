import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { ENV } from '@/shared/config';
import { Icon } from '@/shared/ui/icon';
import { logout, ROLE_LABEL, useSession } from '@/admin/entities/session';
import type { AdminNavItem } from '../model/admin-nav-item';
import styles from './AdminLayout.module.css';

// Разделы без path показываются неактивными со словом «скоро»
const NAV_ITEMS: AdminNavItem[] = [
    { title: 'Главная', icon: 'pulse', path: '/', end: true },
    { title: 'Расписание', icon: 'calendar', path: '/schedule' },
    { title: 'Заявки', icon: 'clock', path: '/waitlist' },
    { title: 'Записи', icon: 'clipboard', path: '/appointments' },
    { title: 'Кабинеты', icon: 'building', path: '/rooms', adminOnly: true },
    { title: 'Специалисты', icon: 'doctor', path: '/doctors', adminOnly: true },
    { title: 'Услуги и цены', icon: 'stethoscope', path: '/services', adminOnly: true },
    { title: 'Новости', icon: 'news', path: '/news' },
    { title: 'Контакты', icon: 'phone', path: '/contacts', adminOnly: true },
    { title: 'О центре и ДМС', icon: 'building', path: '/pages', adminOnly: true },
    { title: 'Пользователи', icon: 'shield', path: '/users', adminOnly: true },
];

export const AdminLayout: React.FC = () => {
    const session = useSession();
    const [menuOpen, setMenuOpen] = useState(false);
    const user = session?.user;
    const navItems = NAV_ITEMS.filter((item) => !item.adminOnly || user?.role === 'Administrator');

    return (
        <div className={styles.layout}>
            <aside className={`${styles.sidebar} ${menuOpen ? styles.sidebarOpen : ''}`}>
                <div className={styles.brand}>
                    <img src="/icon.svg" alt="" className={styles.logo} />
                    <span>
                        <span className={styles.brandName}>
                            СитиМед<span className={styles.plus}>Плюс</span>
                        </span>
                        <span className={styles.brandCaption}>Админка</span>
                    </span>
                </div>

                <nav className={styles.nav} aria-label="Разделы админки" onClick={() => setMenuOpen(false)}>
                    {navItems.map((item) =>
                        item.path ? (
                            <NavLink
                                key={item.title}
                                to={item.path}
                                end={item.end}
                                className={({ isActive }) => `${styles.navItem} ${isActive ? styles.navItemActive : ''}`}
                            >
                                <Icon name={item.icon} size={20} />
                                {item.title}
                            </NavLink>
                        ) : (
                            <span key={item.title} className={`${styles.navItem} ${styles.navItemSoon}`} aria-disabled="true">
                                <Icon name={item.icon} size={20} />
                                {item.title}
                                <span className={styles.soon}>скоро</span>
                            </span>
                        ),
                    )}
                </nav>

                <div className={styles.footer}>
                    <a href={ENV.SITE_URL} className={styles.siteLink} target="_blank" rel="noopener noreferrer">
                        Открыть сайт
                        <Icon name="arrowUpRight" size={16} strokeWidth={2.2} />
                    </a>
                    {user && (
                        <div className={styles.user}>
                            <span className={styles.avatar} aria-hidden="true">
                                {user.fullName.charAt(0).toUpperCase()}
                            </span>
                            <span className={styles.userText}>
                                <span className={styles.userName}>{user.fullName}</span>
                                <span className={styles.userRole}>{ROLE_LABEL[user.role]}</span>
                            </span>
                            <button type="button" className={styles.logout} onClick={() => logout()} title="Выйти" aria-label="Выйти">
                                <Icon name="logout" size={18} strokeWidth={2} />
                            </button>
                        </div>
                    )}
                </div>
            </aside>

            <div className={styles.content}>
                <header className={styles.mobileBar}>
                    <button type="button" className={styles.burger} onClick={() => setMenuOpen((open) => !open)} aria-label="Меню" aria-expanded={menuOpen}>
                        <span />
                        <span />
                        <span />
                    </button>
                    <span className={styles.brandName}>
                        СитиМед<span className={styles.plus}>Плюс</span> · Админка
                    </span>
                </header>
                <main className={styles.main}>
                    <Outlet />
                </main>
            </div>
        </div>
    );
};
