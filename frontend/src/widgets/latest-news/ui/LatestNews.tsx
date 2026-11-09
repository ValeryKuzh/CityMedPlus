import React from 'react';
import { Link } from 'react-router-dom';
import { NewsCard, newsApi } from '@/entities/news';
import { ROUTES } from '@/shared/config';
import { useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { SectionHeading } from '@/shared/ui/section-heading';
import styles from './LatestNews.module.css';

const LATEST_COUNT = 3;

/** Три свежие новости на главной; без новостей или при ошибке API блок скрыт. */
export const LatestNews: React.FC = () => {
    const { data } = useAsyncData('news-latest', () => newsApi.getNews(1, LATEST_COUNT));
    const articles = data?.items.slice(0, LATEST_COUNT) ?? [];

    if (articles.length === 0) return null;

    return (
        <section className={`container ${styles.section}`} aria-label="Новости" data-testid="latest-news">
            <SectionHeading
                eyebrow="Новости"
                title="Что нового в центре"
                action={
                    <Link to={ROUTES.news} className="btn btn--ghost btn--sm">
                        Все новости
                        <Icon name="arrowRight" size={16} strokeWidth={2.2} />
                    </Link>
                }
            />
            <ul className={styles.grid}>
                {articles.map((article) => (
                    <li key={article.id}>
                        <NewsCard article={article} />
                    </li>
                ))}
            </ul>
        </section>
    );
};
