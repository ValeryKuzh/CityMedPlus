import React from 'react';
import styles from './PageHeader.module.css';

interface IPageHeaderProps {
    title: string;
    description?: string;
    /** Ссылка «назад» над заголовком */
    back?: React.ReactNode;
    actions?: React.ReactNode;
}

export const PageHeader: React.FC<IPageHeaderProps> = ({ title, description, back, actions }) => (
    <header className={styles.header}>
        <div className={styles.text}>
            {back}
            <h1 className={styles.title}>{title}</h1>
            {description && <p className={styles.description}>{description}</p>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
    </header>
);
