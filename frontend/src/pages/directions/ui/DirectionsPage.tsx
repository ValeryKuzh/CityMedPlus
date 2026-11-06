import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { catalogApi, DirectionCard, searchServices } from '@/entities/catalog';
import { BookableServiceRow } from '@/features/book-service';
import { ROUTES, SITE_SECTIONS } from '@/shared/config';
import { pluralize, useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { PageIntro } from '@/shared/ui/page-intro';
import { SearchInput } from '@/shared/ui/search-input';
import styles from './DirectionsPage.module.css';

const SKELETONS = 6;

/** Направления медцентра: сетка направлений и поиск по всем услугам. Запрос хранится в адресе (?q=…). */
export const DirectionsPage: React.FC = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [openId, setOpenId] = useState<number | null>(null);
    const query = searchParams.get('q') ?? '';

    const directions = useAsyncData('catalog-directions', () => catalogApi.getDirections());
    const services = useAsyncData('catalog-services', () => catalogApi.getAllServices());

    const found = useMemo(
        () => (services.data && query.trim() ? searchServices(services.data, query) : []),
        [services.data, query],
    );

    const setQuery = (value: string) =>
        setSearchParams(value ? { q: value } : {}, { replace: true });

    const isSearching = query.trim().length > 0;
    const error = directions.error ?? services.error;

    return (
        <>
            <PageIntro
                title={SITE_SECTIONS.directions.title}
                lead="Выберите направление — внутри специалисты, услуги и цены. Или найдите нужную услугу поиском."
                icon={<Icon name={SITE_SECTIONS.directions.icon} size={30} />}
                aside={
                    <Link to={ROUTES.prices} className="btn btn--ghost">
                        <Icon name="clipboard" />
                        Весь прайс-лист
                    </Link>
                }
            />

            <div className={`container ${styles.body}`}>
                <div className={styles.searchBar}>
                    <SearchInput
                        value={query}
                        onChange={setQuery}
                        placeholder="Например: УЗИ почек, панорамный снимок, консультация кардиолога"
                        label="Поиск услуги"
                    />
                </div>

                {error ? (
                    <div className={styles.state}>
                        <span className={styles.stateIcon}>
                            <Icon name="alert" size={28} />
                        </span>
                        <h2 className={styles.stateTitle}>Не удалось загрузить направления</h2>
                        <p className={styles.stateText}>Проверьте подключение к интернету и попробуйте ещё раз.</p>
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
                ) : isSearching ? (
                    !services.data ? (
                        <p className={styles.summary}>Ищем…</p>
                    ) : found.length === 0 ? (
                        <div className={styles.state}>
                            <span className={styles.stateIcon}>
                                <Icon name="search" size={28} />
                            </span>
                            <h2 className={styles.stateTitle}>Ничего не нашли</h2>
                            <p className={styles.stateText}>
                                Попробуйте сформулировать иначе или позвоните нам — администратор подскажет, какая услуга нужна.
                            </p>
                            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setQuery('')}>
                                Показать все направления
                            </button>
                        </div>
                    ) : (
                        <>
                            <p className={styles.summary} aria-live="polite">
                                Найдено: <strong>{found.length} {pluralize(found.length, ['услуга', 'услуги', 'услуг'])}</strong>
                            </p>
                            <ul className={styles.results}>
                                {found.map((service) => (
                                    <BookableServiceRow key={service.id} service={service} showDirection open={openId === service.id} onToggle={(open) => setOpenId(open ? service.id : null)} />
                                ))}
                            </ul>
                        </>
                    )
                ) : (
                    <ul className={styles.grid} aria-busy={!directions.data}>
                        {directions.data
                            ? directions.data.map((direction) => (
                                  <li key={direction.id}>
                                      <DirectionCard direction={direction} />
                                  </li>
                              ))
                            : Array.from({ length: SKELETONS }, (_, index) => (
                                  <li key={index} className={styles.skeleton} aria-hidden="true" />
                              ))}
                    </ul>
                )}
            </div>
        </>
    );
};
