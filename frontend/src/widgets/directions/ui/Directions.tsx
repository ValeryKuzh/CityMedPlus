import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/shared/config';
import { Icon } from '@/shared/ui/icon';
import { SectionHeading } from '@/shared/ui/section-heading';
import { DIRECTIONS } from '../model/directions';
import styles from './Directions.module.css';

export const Directions: React.FC = () => (
    <section className={styles.section}>
        <div className="container">
            <SectionHeading
                eyebrow="Направления"
                title="Специалисты по 12 направлениям"
                description="Нажмите на направление, чтобы посмотреть услуги, врачей и цены."
                action={
                    <Link to={ROUTES.services} className="btn btn--ghost btn--sm">
                        Все услуги
                        <Icon name="arrowRight" />
                    </Link>
                }
            />
            <ul className={styles.grid}>
                {DIRECTIONS.map((direction) => (
                    <li key={direction.slug}>
                        <Link to={`${ROUTES.services}#${direction.slug}`} className={styles.card}>
                            <span className={styles.icon}>
                                <Icon name={direction.icon} size={24} />
                            </span>
                            <span className={styles.title}>{direction.title}</span>
                            <span className={styles.arrow} aria-hidden="true">
                                <Icon name="arrowRight" size={18} strokeWidth={2} />
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    </section>
);
