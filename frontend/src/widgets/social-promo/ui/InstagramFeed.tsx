import React from 'react';
import { instagramApi } from '@/entities/instagram';
import { useAsyncData } from '@/shared/lib';
import styles from './InstagramFeed.module.css';

interface IInstagramFeedProps {
    /** Куда ведут заглушки — профиль в Instagram */
    profileUrl: string;
}

const FEED_SIZE = 6;

/**
 * Сетка 3×2 из последних постов Instagram: каждое фото ведёт на свой пост.
 * Пока посты грузятся или если их нет (API недоступен, ошибка, постов меньше 6) — серые заглушки со ссылкой на профиль.
 */
export const InstagramFeed: React.FC<IInstagramFeedProps> = ({ profileUrl }) => {
    const { data: posts } = useAsyncData('instagram-latest', () => instagramApi.getLatestPosts(FEED_SIZE));
    const livePosts = posts && posts.length >= FEED_SIZE ? posts.slice(0, FEED_SIZE) : null;

    if (!livePosts) {
        return (
            <div className={styles.feed}>
                {Array.from({ length: FEED_SIZE }, (_, index) => (
                    <a
                        key={index}
                        href={profileUrl}
                        className={`${styles.item} ${styles.placeholder}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Открыть Instagram"
                    />
                ))}
            </div>
        );
    }

    return (
        <div className={styles.feed}>
            {livePosts.map((post) => (
                <a key={post.id} href={post.permalink} className={styles.item} target="_blank" rel="noopener noreferrer">
                    <img
                        src={post.imageUrl}
                        alt={post.caption ? post.caption.slice(0, 120) : 'Пост в Instagram'}
                        className={styles.image}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                    />
                </a>
            ))}
        </div>
    );
};
