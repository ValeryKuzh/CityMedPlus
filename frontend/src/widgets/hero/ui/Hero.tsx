import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/shared/config';
import { Icon } from '@/shared/ui/icon';
import styles from './Hero.module.css';

// Факты, которых нет в секциях ниже — чтобы не повторяться
const STATS = [
    { value: 'с 7:00', label: 'приём с понедельника по воскресенье' },
];

export const Hero: React.FC = () => (
    <section className={styles.hero}>
        <div className={`container ${styles.inner}`}>
            <div className={styles.content}>

                <h1 className={styles.title}>
                    Качественная медицина
                    <div className={styles.accent}>во благо жизни</div>
                </h1>

                <p className={styles.lead}>
                    Консультации врачей, процедуры и анализы в одном центре. Без очередей, с понятными ценами
                    и специалистами, которые объяснят всё простыми словами.
                </p>

                <div className={styles.actions}>
                    <Link to={ROUTES.appointment} className="btn btn--accent">
                        Записаться на приём
                        <Icon name="arrowRight" />
                    </Link>
                    <Link to={ROUTES.directions} className="btn btn--ghost">
                        Все направления
                    </Link>
                </div>

                <dl className={styles.stats}>
                    {STATS.map((stat) => (
                        <div key={stat.label} className={styles.stat}>
                            <dt className={styles.statValue}>{stat.value}</dt>
                            <dd className={styles.statLabel}>{stat.label}</dd>
                        </div>
                    ))}
                </dl>

            </div>

            <div className={styles.visual} aria-hidden="true">
                <span className={styles.orbit} />
                <div className={styles.panel}>
                    <span className={`${styles.ring} ${styles.ring1}`} />
                    <span className={`${styles.ring} ${styles.ring2}`} />
                    <span className={`${styles.ring} ${styles.ring3}`} />
                    <div className={styles.emblem}>
                        <img src="/icon.svg" alt="" />
                    </div>
                </div>

                <div className={`${styles.floatCard} ${styles.floatTop}`}>
                    <span className={`${styles.floatIcon} ${styles.floatIconTeal}`}>
                        <Icon name="calendar" size={20} />
                    </span>
                    <span>
                        <strong>Онлайн-запись</strong>
                        <small>круглосуточно, за минуту</small>
                    </span>
                </div>

                <div className={`${styles.floatCard} ${styles.floatTopRight}`}>
                    <span className={`${styles.floatIcon} ${styles.floatIconGreen}`}>
                        <Icon name="tooth" size={20} />
                    </span>
                    <span>
                        <strong>Стоматология</strong>
                        <small>лечение зубов</small>
                    </span>
                </div>

                <div className={`${styles.floatCard} ${styles.floatBottom}`}>
                    <span className={`${styles.floatIcon} ${styles.floatIconAmber}`}>
                        <Icon name="flask" size={20} />
                    </span>
                    <span>
                        <strong>Анализы</strong>
                        <small>результаты на электронную почту</small>
                    </span>
                </div>
            </div>
        </div>
    </section>
);
