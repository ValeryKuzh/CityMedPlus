import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/shared/config';
import { readCookieConsent, saveCookieConsent, type CookieConsent as Consent } from '../lib/cookie-consent';
import styles from './CookieConsent.module.css';

/** Баннер согласия на cookie. Выбор сохраняется в браузере. */
export const CookieConsent: React.FC = () => {
    const [answered, setAnswered] = useState(() => readCookieConsent() !== null);

    if (answered) return null;

    const answer = (value: Consent) => {
        saveCookieConsent(value);
        setAnswered(true);
    };

    return (
        <section className={styles.banner} role="region" aria-label="Настройки cookie" data-testid="cookie-consent">
            <p className={styles.text}>
                Сайт использует файлы cookie, чтобы корректно работать и помогать вам записываться на приём. Нажимая
                «Принять», вы соглашаетесь на их использование. Можно оставить только необходимые. Подробнее — в{' '}
                <Link to={ROUTES.privacy} className={styles.link}>
                    политике обработки персональных данных
                </Link>
                .
            </p>
            <div className={styles.actions}>
                <button type="button" className="btn btn--primary" onClick={() => answer('all')}>
                    Принять
                </button>
                <button type="button" className="btn btn--ghost" onClick={() => answer('necessary')}>
                    Только необходимые
                </button>
            </div>
        </section>
    );
};
