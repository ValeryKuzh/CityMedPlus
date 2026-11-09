import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/shared/config';
import { Icon } from '@/shared/ui/icon';
import { formatNewsDate } from '../../lib/format-news-date';
import type { INewsSummary } from '../../model/news-summary';
import { NewsCover } from '../NewsCover/NewsCover';
import styles from './NewsCard.module.css';

interface INewsCardProps {
    article: INewsSummary;
}

export const NewsCard: React.FC<INewsCardProps> = ({ article }) => (
    <Link to={`${ROUTES.news}/${article.id}`} className={styles.card} data-testid="news-card">
        <NewsCover coverUrl={article.coverUrl} className={styles.cover} />
        <div className={styles.info}>
            <time dateTime={article.publishedAt} className={styles.date}>
                {formatNewsDate(article.publishedAt)}
            </time>
            <h3 className={styles.title}>{article.title}</h3>
            <p className={styles.summary}>{article.summary}</p>
        </div>
        <span className={styles.more}>
            Читать
            <span className={styles.arrow}>
                <Icon name="arrowRight" size={18} strokeWidth={2.2} />
            </span>
        </span>
    </Link>
);
