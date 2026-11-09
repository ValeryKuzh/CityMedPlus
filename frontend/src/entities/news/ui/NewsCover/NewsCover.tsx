import React from 'react';
import { Icon } from '@/shared/ui/icon';
import styles from './NewsCover.module.css';

interface INewsCoverProps {
    coverUrl: string | null;
    className?: string;
    eager?: boolean;
}

/** Обложка новости; без картинки показываем фирменную заглушку. */
export const NewsCover: React.FC<INewsCoverProps> = ({ coverUrl, className = '', eager = false }) => (
    <div className={`${styles.cover} ${className}`}>
        {coverUrl ? (
            <img src={coverUrl} alt="" className={styles.image} loading={eager ? 'eager' : 'lazy'} />
        ) : (
            <span className={styles.placeholder} aria-hidden="true">
                <Icon name="news" size={44} strokeWidth={1.6} />
            </span>
        )}
    </div>
);
