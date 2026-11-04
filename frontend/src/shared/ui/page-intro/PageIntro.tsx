import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/shared/config';
import type { IBreadcrumb } from './breadcrumb';
import styles from './PageIntro.module.css';

interface IPageIntroProps {
    title: string;
    lead?: string;
    /** Промежуточные крошки между «Главная» и текущей страницей */
    breadcrumbs?: IBreadcrumb[];
    icon?: React.ReactNode;
    aside?: React.ReactNode;
}

export const PageIntro: React.FC<IPageIntroProps> = ({ title, lead, breadcrumbs = [], icon, aside }) => (
    <section className={styles.intro}>
        <div className="container">
            <nav className={styles.breadcrumbs} aria-label="Хлебные крошки">
                <Link to={ROUTES.home}>Главная</Link>
                {breadcrumbs.map((crumb) => (
                    <React.Fragment key={crumb.label}>
                        <span aria-hidden="true">/</span>
                        {crumb.to ? <Link to={crumb.to}>{crumb.label}</Link> : <span>{crumb.label}</span>}
                    </React.Fragment>
                ))}
                <span aria-hidden="true">/</span>
                <span aria-current="page">{title}</span>
            </nav>

            <div className={styles.row}>
                <div className={styles.head}>
                    {icon && <span className={styles.icon}>{icon}</span>}
                    <div>
                        <h1 className={styles.title}>{title}</h1>
                        {lead && <p className={styles.lead}>{lead}</p>}
                    </div>
                </div>
                {aside && <div className={styles.aside}>{aside}</div>}
            </div>
        </div>
    </section>
);
