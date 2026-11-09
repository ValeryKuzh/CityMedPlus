import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/shared/config';
import styles from './NotFoundPage.module.css';

/** Страница для несуществующего адреса. */
export const NotFoundPage: React.FC = () => (
    <div className={`container ${styles.page}`} data-testid="page-not-found">
        <p className={styles.code}>404</p>
        <h1 className={styles.title}>Страница не найдена</h1>
        <p className={styles.text}>Возможно, ссылка устарела или адрес набран с ошибкой.</p>
        <Link to={ROUTES.home} className="btn btn--primary btn--sm">
            На главную
        </Link>
    </div>
);
