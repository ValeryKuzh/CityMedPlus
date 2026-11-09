import React from 'react';
import { NewsCard, NewsCardSkeleton, useNewsFeed } from '@/entities/news';
import { SITE_SECTIONS } from '@/shared/config';
import { Icon } from '@/shared/ui/icon';
import { PageIntro } from '@/shared/ui/page-intro';
import styles from './NewsPage.module.css';

const PAGE_SIZE = 12;

export const NewsPage: React.FC = () => {
    const { items, isLoading, isFirstLoad, error, hasMore, loadMore, retry } = useNewsFeed(PAGE_SIZE);
    const isEmpty = !isLoading && !error && items.length === 0;

    return (
        <>
            <PageIntro
                title={SITE_SECTIONS.news.title}
                lead={SITE_SECTIONS.news.description}
                icon={<Icon name={SITE_SECTIONS.news.icon} size={30} />}
            />
            <div className={`container ${styles.body}`}>
                {isFirstLoad && (
                    <div className={styles.grid} aria-busy="true" data-testid="news-skeleton">
                        {Array.from({ length: 6 }, (_, index) => (
                            <NewsCardSkeleton key={index} />
                        ))}
                    </div>
                )}

                {items.length > 0 && (
                    <ul className={styles.grid}>
                        {items.map((article) => (
                            <li key={article.id}>
                                <NewsCard article={article} />
                            </li>
                        ))}
                    </ul>
                )}

                {isEmpty && (
                    <div className={styles.state} data-testid="news-empty">
                        <p className={styles.stateTitle}>Новостей пока нет.</p>
                    </div>
                )}

                {error && (
                    <div className={styles.state} role="alert" data-testid="news-error">
                        <p className={styles.stateTitle}>Не удалось загрузить новости</p>
                        <p className={styles.stateText}>Проверьте подключение к интернету и попробуйте ещё раз.</p>
                        <button type="button" className="btn btn--primary btn--sm" onClick={retry}>
                            Повторить
                        </button>
                    </div>
                )}

                {items.length > 0 && !error && hasMore && (
                    <div className={styles.more}>
                        <button type="button" className="btn btn--ghost" onClick={loadMore} disabled={isLoading} data-testid="news-more">
                            {isLoading ? 'Загружаем…' : 'Показать ещё'}
                        </button>
                    </div>
                )}
            </div>
        </>
    );
};
