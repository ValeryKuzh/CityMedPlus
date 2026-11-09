import { useCallback, useEffect, useState } from 'react';
import { newsApi } from '../api/news.api';
import type { INewsPage } from '../model/news-page';

/** Лента новостей с подгрузкой: «Показать ещё» добавляет следующую страницу к уже загруженным. */
export function useNewsFeed(pageSize: number) {
    const [pages, setPages] = useState<INewsPage[]>([]);
    const [requested, setRequested] = useState(1);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let cancelled = false;

        newsApi.getNews(requested, pageSize).then(
            (page) => {
                if (cancelled) return;
                setFailed(false);
                setPages((current) => [...current.slice(0, requested - 1), page]);
            },
            () => !cancelled && setFailed(true),
        );

        return () => {
            cancelled = true;
        };
    }, [requested, attempt, pageSize]);

    const items = pages.flatMap((page) => page.items);
    const total = pages.length > 0 ? pages[pages.length - 1].total : 0;
    const isLoading = pages.length < requested && !failed;

    const loadMore = useCallback(() => setRequested((value) => value + 1), []);
    const retry = useCallback(() => {
        setFailed(false);
        setAttempt((value) => value + 1);
    }, []);

    return { items, isLoading, isFirstLoad: pages.length === 0 && isLoading, error: failed, hasMore: items.length < total, loadMore, retry };
}
