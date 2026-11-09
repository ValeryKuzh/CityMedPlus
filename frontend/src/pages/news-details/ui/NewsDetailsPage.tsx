import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { formatNewsDate, NewsBody, newsApi, NewsCover } from '@/entities/news';
import { ROUTES } from '@/shared/config';
import { isNotFoundError, useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import styles from './NewsDetailsPage.module.css';

export const NewsDetailsPage: React.FC = () => {
    const id = Number(useParams().id);
    const invalidId = !Number.isInteger(id);
    const { data, error, retry } = useAsyncData(`news:${id}`, () => (invalidId ? Promise.reject({ status: 404 }) : newsApi.getById(id)));
    const article = data?.id === id ? data : undefined;

    const backLink = (
        <Link to={ROUTES.news} className={styles.back}>
            <Icon name="arrowLeft" size={18} strokeWidth={2.2} />
            Все новости
        </Link>
    );

    if (error) {
        const notFound = isNotFoundError(error);
        return (
            <div className={`container ${styles.page}`}>
                {backLink}
                <div className={styles.state} data-testid={notFound ? 'news-not-found' : 'news-error'}>
                    <h1 className={styles.stateTitle}>{notFound ? 'Новость не найдена' : 'Не удалось загрузить новость'}</h1>
                    <p className={styles.stateText}>
                        {notFound ? 'Возможно, ссылка устарела. Посмотрите другие новости центра.' : 'Проверьте подключение к интернету и попробуйте ещё раз.'}
                    </p>
                    {notFound ? (
                        <Link to={ROUTES.news} className="btn btn--primary btn--sm">
                            Все новости
                        </Link>
                    ) : (
                        <button type="button" className="btn btn--primary btn--sm" onClick={retry}>
                            Повторить
                        </button>
                    )}
                </div>
            </div>
        );
    }

    if (!article) {
        return (
            <div className={`container ${styles.page}`} aria-busy="true">
                {backLink}
                <div className={styles.article}>
                    <div className={`${styles.skeleton} ${styles.skeletonLine}`} />
                    <div className={`${styles.skeleton} ${styles.skeletonTitle}`} />
                    <div className={`${styles.skeleton} ${styles.skeletonCover}`} />
                </div>
            </div>
        );
    }

    return (
        <div className={`container ${styles.page}`}>
            {backLink}
            <article className={styles.article} data-testid="news-article">
                <time dateTime={article.publishedAt} className={styles.date}>
                    {formatNewsDate(article.publishedAt)}
                </time>
                <h1 className={styles.title}>{article.title}</h1>
                {article.coverUrl && <NewsCover coverUrl={article.coverUrl} className={styles.cover} eager />}
                <NewsBody body={article.body} />
                <Link to={ROUTES.news} className={`btn btn--ghost btn--sm ${styles.bottomBack}`}>
                    <Icon name="arrowLeft" size={16} strokeWidth={2.2} />
                    Все новости
                </Link>
            </article>
        </div>
    );
};
