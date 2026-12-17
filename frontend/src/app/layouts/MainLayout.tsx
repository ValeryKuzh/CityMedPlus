import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useClinic } from '@/entities/clinic';
import { Header } from '@/widgets/header';
import { Footer } from '@/widgets/footer';
import { CookieConsent } from '@/widgets/cookie-consent';
import { QuickContact } from '@/widgets/quick-contact';
import styles from './MainLayout.module.css';

export const MainLayout: React.FC = () => {
    const clinic = useClinic();
    const { pathname, hash } = useLocation();

    // При смене страницы — наверх; при ссылке с якорем — к нужной секции.
    // Браузер сам к якорю в SPA не прокрутит: на момент загрузки секции ещё не отрисованы.
    useEffect(() => {
        if (!hash) {
            window.scrollTo({ top: 0, behavior: 'instant' });
            return;
        }

        const frame = window.requestAnimationFrame(() => {
            document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: 'smooth' });
        });
        return () => window.cancelAnimationFrame(frame);
    }, [pathname, hash]);

    return (
        <div className={styles.layout}>
            <Header clinic={clinic} />
            <main className={styles.main}>
                <Outlet />
            </main>
            <Footer clinic={clinic} />
            <QuickContact clinic={clinic} />
            <CookieConsent />
        </div>
    );
};
