import React, { useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { searchServices, type IMedicalService } from '@/entities/catalog';
import { ENV, ROUTES } from '@/shared/config';
import { useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { catalogAdminApi, serviceToRequest } from '@/admin/features/manage-catalog';
import { getApiErrorMessage } from '@/admin/shared/lib';
import { PageHeader } from '@/admin/shared/ui/page-header';
import { DirectionsNav } from './DirectionsNav';
import { ServicesTable } from './ServicesTable';
import styles from './CatalogPage.module.css';

/** Направления и услуги: список слева, услуги выбранного направления справа (?direction=ID). */
export const CatalogPage: React.FC = () => {
    const location = useLocation();
    const [searchParams, setSearchParams] = useSearchParams();
    const [search, setSearch] = useState('');
    const [busyId, setBusyId] = useState<number | null>(null);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(() => {
        const text = (location.state as { message?: string } | null)?.message;
        return text ? { type: 'success', text } : null;
    });

    const directions = useAsyncData('admin-catalog-directions', () => catalogAdminApi.getDirections());
    const services = useAsyncData('admin-catalog-services', () => catalogAdminApi.getServices());

    const selectedId = Number(searchParams.get('direction')) || null;
    const selected = directions.data?.find((item) => item.id === selectedId) ?? null;

    // Сколько услуг в направлении всего, включая скрытые (в ответе API — только видимые)
    const totals = useMemo(() => {
        const map = new Map<number, number>();
        (services.data ?? []).forEach((item) => map.set(item.directionId, (map.get(item.directionId) ?? 0) + 1));
        return map;
    }, [services.data]);

    const query = search.trim();
    const visible = useMemo(() => {
        const list = services.data ?? [];
        const scoped = selected ? list.filter((item) => item.directionId === selected.id) : list;
        return query ? searchServices(scoped, query) : scoped;
    }, [services.data, selected, query]);

    const selectDirection = (id: number | null) => {
        setSearchParams(id ? { direction: String(id) } : {}, { replace: true });
    };

    const toggleVisibility = async (service: IMedicalService) => {
        setBusyId(service.id);
        try {
            await catalogAdminApi.updateService(service.id, serviceToRequest(service, { isActive: !service.isActive }));
            setMessage({ type: 'success', text: `«${service.title}» ${service.isActive ? 'скрыта с сайта' : 'снова на сайте'}.` });
            services.retry();
            directions.retry();
        } catch (error) {
            setMessage({ type: 'error', text: getApiErrorMessage(error) });
        } finally {
            setBusyId(null);
        }
    };

    const remove = async (service: IMedicalService) => {
        if (!window.confirm(`Удалить услугу «${service.title}»? Это нельзя отменить. Чтобы временно убрать её с сайта, нажмите «Скрыть».`)) {
            return;
        }

        setBusyId(service.id);
        try {
            await catalogAdminApi.deleteService(service.id);
            setMessage({ type: 'success', text: `Услуга «${service.title}» удалена.` });
            services.retry();
            directions.retry();
        } catch (error) {
            setMessage({ type: 'error', text: getApiErrorMessage(error) });
        } finally {
            setBusyId(null);
        }
    };

    const loadError = directions.error ?? services.error;
    const loaded = directions.data && services.data;
    const newServiceLink = selected ? `/services/items/new?direction=${selected.id}` : '/services/items/new';

    return (
        <>
            <PageHeader
                title="Услуги и цены"
                description="Каталог услуг на сайте: направления, цены, памятки по подготовке. Изменения видны пациентам сразу."
                actions={
                    <>
                        <a href={`${ENV.SITE_URL}${ROUTES.prices}`} className="btn btn--ghost btn--sm" target="_blank" rel="noopener noreferrer">
                            Прайс на сайте
                            <Icon name="arrowUpRight" size={16} strokeWidth={2.2} />
                        </a>
                        <Link to={newServiceLink} className="btn btn--accent">
                            <Icon name="plus" strokeWidth={2.2} />
                            Добавить услугу
                        </Link>
                    </>
                }
            />

            {message && (
                <div className={`${styles.message} ${message.type === 'error' ? styles.messageError : ''}`} role="status">
                    <Icon name={message.type === 'error' ? 'alert' : 'check'} size={18} strokeWidth={2.2} />
                    <span>{message.text}</span>
                    <button type="button" className={styles.messageClose} onClick={() => setMessage(null)} aria-label="Закрыть">
                        <Icon name="close" size={16} strokeWidth={2.2} />
                    </button>
                </div>
            )}

            {loadError ? (
                <div className={styles.state}>
                    <p>{getApiErrorMessage(loadError, 'Не удалось загрузить каталог.')}</p>
                    <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        onClick={() => {
                            directions.retry();
                            services.retry();
                        }}
                    >
                        Повторить
                    </button>
                </div>
            ) : !loaded ? (
                <div className={styles.state}>Загружаем каталог…</div>
            ) : (
                <div className={styles.layout}>
                    <DirectionsNav
                        directions={directions.data}
                        totals={totals}
                        totalServices={services.data.length}
                        selectedId={selected?.id ?? null}
                        onSelect={selectDirection}
                    />

                    <section className={styles.panel}>
                        <div className={styles.panelHead}>
                            <div className={styles.panelText}>
                                <h2 className={styles.panelTitle}>
                                    {selected ? selected.title : 'Все услуги'}
                                    {selected && !selected.isActive && <span className={styles.hiddenBadge}>Скрыто</span>}
                                </h2>
                                <p className={styles.panelHint}>
                                    {selected
                                        ? selected.description || `Страница /directions/${selected.slug}`
                                        : 'Выберите направление слева, чтобы править его услуги и порядок.'}
                                </p>
                            </div>
                            {selected && (
                                <div className={styles.panelActions}>
                                    {selected.isActive && (
                                        <a
                                            href={`${ENV.SITE_URL}${ROUTES.directions}/${selected.slug}`}
                                            className={styles.iconButton}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title="Открыть на сайте"
                                            aria-label={`Открыть на сайте: ${selected.title}`}
                                        >
                                            <Icon name="arrowUpRight" size={18} strokeWidth={2.2} />
                                        </a>
                                    )}
                                    <Link to={`/services/directions/${selected.id}`} className="btn btn--ghost btn--sm">
                                        Настроить направление
                                    </Link>
                                </div>
                            )}
                        </div>

                        <label className={styles.search}>
                            <Icon name="search" size={18} className={styles.searchIcon} />
                            <input
                                type="search"
                                className="admin-input"
                                placeholder={selected ? `Поиск в «${selected.title}»` : 'Поиск по всем услугам'}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                aria-label="Поиск услуги"
                            />
                        </label>

                        {visible.length === 0 ? (
                            <div className={styles.empty}>
                                {query ? (
                                    <p>Ничего не нашли — попробуйте изменить запрос.</p>
                                ) : (
                                    <>
                                        <p>{selected ? 'В направлении пока нет услуг.' : 'Услуг пока нет.'}</p>
                                        <Link to={newServiceLink} className="btn btn--accent btn--sm">
                                            Добавить услугу
                                        </Link>
                                    </>
                                )}
                            </div>
                        ) : (
                            <ServicesTable
                                services={visible}
                                showDirection={!selected}
                                busyId={busyId}
                                stale={services.isLoading}
                                onToggleVisibility={toggleVisibility}
                                onDelete={remove}
                            />
                        )}
                    </section>
                </div>
            )}
        </>
    );
};
