import React, { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { clinicNow, pluralize, useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { getNewsStatus, newsAdminApi, NEWS_STATUS_FILTERS, type INewsListItem, type NewsStatusFilter } from '@/admin/features/manage-news';
import { getApiErrorMessage } from '@/admin/shared/lib';
import { Banner } from '@/admin/shared/ui/banner';
import { ConfirmDialog } from '@/admin/shared/ui/confirm-dialog';
import { PageHeader } from '@/admin/shared/ui/page-header';
import { StateBlock } from '@/admin/shared/ui/state-block';
import { NewsRow } from './NewsRow';
import styles from './NewsListPage.module.css';

type Message = { type: 'success' | 'error'; text: string };

/** Новости клиники: черновики, опубликованные и запланированные статьи. */
export const NewsListPage: React.FC = () => {
    const location = useLocation();
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<NewsStatusFilter>('all');
    const [message, setMessage] = useState<Message | null>(() => {
        const text = (location.state as { message?: string } | null)?.message;
        return text ? { type: 'success', text } : null;
    });
    const [deleting, setDeleting] = useState<INewsListItem | null>(null);
    const [busy, setBusy] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    const news = useAsyncData('admin-news', () => newsAdminApi.getAll('all'));

    const items = useMemo(() => {
        const now = clinicNow();
        return (news.data ?? []).map((item) => ({ item, status: getNewsStatus(item, now) }));
    }, [news.data]);

    const counts = useMemo(() => {
        const published = items.filter(({ item }) => item.isPublished).length;
        return { all: items.length, published, draft: items.length - published };
    }, [items]);

    const visible = useMemo(() => {
        const query = search.trim().toLowerCase();
        return items.filter(({ item }) => {
            if (filter === 'published' && !item.isPublished) return false;
            if (filter === 'draft' && item.isPublished) return false;
            return !query || item.title.toLowerCase().includes(query);
        });
    }, [items, filter, search]);

    const confirmDelete = async () => {
        if (!deleting) return;
        setBusy(true);
        setDeleteError(null);
        try {
            await newsAdminApi.remove(deleting.id);
            setMessage({ type: 'success', text: `Новость «${deleting.title}» удалена.` });
            setDeleting(null);
            news.retry();
        } catch (error) {
            setDeleteError(getApiErrorMessage(error, 'Не удалось удалить новость.'));
        } finally {
            setBusy(false);
        }
    };

    return (
        <>
            <PageHeader
                title="Новости"
                description="Статьи для раздела новостей на сайте."
                actions={
                    <Link to="/news/new" className="btn btn--accent">
                        <Icon name="plus" strokeWidth={2.2} />
                        Добавить новость
                    </Link>
                }
            />

            {message && (
                <Banner type={message.type} onClose={() => setMessage(null)}>
                    {message.text}
                </Banner>
            )}

            <div className={styles.toolbar}>
                <label className={styles.search}>
                    <Icon name="search" size={18} className={styles.searchIcon} />
                    <input
                        type="search"
                        className="admin-input"
                        placeholder="Поиск по заголовку"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        aria-label="Поиск новости"
                    />
                </label>
                <div className={styles.tabs} role="group" aria-label="Статус">
                    {NEWS_STATUS_FILTERS.map((tab) => (
                        <button
                            key={tab.value}
                            type="button"
                            className={`${styles.tab} ${filter === tab.value ? styles.tabActive : ''}`}
                            aria-pressed={filter === tab.value}
                            onClick={() => setFilter(tab.value)}
                        >
                            {tab.label}
                            {news.data && <span className={styles.tabCount}>{counts[tab.value]}</span>}
                        </button>
                    ))}
                </div>
            </div>

            {news.error ? (
                <StateBlock onRetry={news.retry}>
                    <p>{getApiErrorMessage(news.error, 'Не удалось загрузить новости.')}</p>
                </StateBlock>
            ) : !news.data ? (
                <StateBlock>Загружаем новости…</StateBlock>
            ) : visible.length === 0 ? (
                <StateBlock>
                    {items.length === 0 ? (
                        <>
                            <p>Новостей пока нет.</p>
                            <Link to="/news/new" className="btn btn--accent btn--sm">
                                Написать первую новость
                            </Link>
                        </>
                    ) : (
                        <p>Ничего не нашли. Попробуйте изменить поиск или фильтр.</p>
                    )}
                </StateBlock>
            ) : (
                <div className={`${styles.table} ${news.isLoading ? styles.tableStale : ''}`}>
                    <div className={styles.summaryLine}>
                        {visible.length} {pluralize(visible.length, ['новость', 'новости', 'новостей'])}
                    </div>
                    <ul className={styles.rows}>
                        {visible.map(({ item, status }) => (
                            <NewsRow
                                key={item.id}
                                item={item}
                                status={status}
                                onDelete={() => {
                                    setDeleteError(null);
                                    setDeleting(item);
                                }}
                            />
                        ))}
                    </ul>
                </div>
            )}

            {deleting && (
                <ConfirmDialog
                    title="Удалить новость?"
                    confirmLabel="Удалить"
                    busy={busy}
                    error={deleteError}
                    onConfirm={() => void confirmDelete()}
                    onClose={() => !busy && setDeleting(null)}
                >
                    <p>
                        Новость «{deleting.title}» и её обложка будут удалены навсегда. Вернуть их не получится.
                    </p>
                </ConfirmDialog>
            )}
        </>
    );
};
