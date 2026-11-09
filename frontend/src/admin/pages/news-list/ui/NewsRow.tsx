import React from 'react';
import { Link } from 'react-router-dom';
import { ENV } from '@/shared/config';
import { Icon } from '@/shared/ui/icon';
import { formatNewsDate, NEWS_STATUS_LABEL, type INewsListItem, type NewsStatus } from '@/admin/features/manage-news';
import styles from './NewsListPage.module.css';

interface INewsRowProps {
    item: INewsListItem;
    status: NewsStatus;
    onDelete: () => void;
}

export const NewsRow: React.FC<INewsRowProps> = ({ item, status, onDelete }) => (
    <li className={styles.row}>
        <div className={styles.thumb}>
            {item.coverUrl ? <img src={item.coverUrl} alt="" loading="lazy" /> : <Icon name="news" size={26} />}
        </div>
        <div className={styles.main}>
            <Link to={`/news/${item.id}`} className={styles.title}>
                {item.title}
            </Link>
            <p className={styles.summary}>{item.summary}</p>
            <p className={styles.date}>
                {item.publishedAt ? `${status === 'scheduled' ? 'Выйдет' : 'Опубликована'}: ${formatNewsDate(item.publishedAt)}` : `Изменена: ${formatNewsDate(item.updatedAt)}`}
            </p>
        </div>
        <span className={`${styles.status} ${styles[`status_${status}`]}`}>{NEWS_STATUS_LABEL[status]}</span>
        <div className={styles.actions}>
            {status === 'published' && (
                <a
                    href={`${ENV.SITE_URL}/news/${item.id}`}
                    className={styles.iconButton}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Открыть на сайте"
                    aria-label={`Открыть на сайте: ${item.title}`}
                >
                    <Icon name="arrowUpRight" size={18} strokeWidth={2.2} />
                </a>
            )}
            <Link to={`/news/${item.id}`} className="btn btn--ghost btn--sm" aria-label={`Изменить: ${item.title}`}>
                Изменить
            </Link>
            <button type="button" className="btn btn--danger btn--sm" onClick={onDelete} aria-label={`Удалить: ${item.title}`}>
                Удалить
            </button>
        </div>
    </li>
);
