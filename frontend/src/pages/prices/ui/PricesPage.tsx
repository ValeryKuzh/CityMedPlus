import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { catalogApi, searchServices } from '@/entities/catalog';
import { BookableServiceRow } from '@/features/book-service';
import { ROUTES, SITE_SECTIONS } from '@/shared/config';
import { pluralize, useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { PageIntro } from '@/shared/ui/page-intro';
import { SearchInput } from '@/shared/ui/search-input';
import styles from './PricesPage.module.css';

/** Сводный прайс-лист: поиск и фильтр по направлению, разделы по направлениям. */
export const PricesPage: React.FC = () => {
    const priceList = useAsyncData('catalog-price-list', () => catalogApi.getPriceList());
    const [query, setQuery] = useState('');
    const [directionId, setDirectionId] = useState<number | null>(null);
    // Запись раскрывается прямо в строке прайса; открыта одна строка
    const [openId, setOpenId] = useState<number | null>(null);

    const groups = useMemo(() => {
        const all = priceList.data ?? [];
        return all
            .filter((group) => directionId === null || group.directionId === directionId)
            .map((group) => ({ ...group, services: searchServices(group.services, query) }))
            .filter((group) => group.services.length > 0);
    }, [priceList.data, query, directionId]);

    const total = groups.reduce((sum, group) => sum + group.services.length, 0);
    const filtered = query.trim().length > 0 || directionId !== null;

    return (
        <>
            <PageIntro
                title={SITE_SECTIONS.prices.title}
                lead="Стоимость консультаций, диагностики и анализов в белорусских рублях. Записаться можно прямо здесь — кнопкой «Записаться» у услуги."
                icon={<Icon name={SITE_SECTIONS.prices.icon} size={30} />}
                aside={
                    <Link to={ROUTES.appointment} className="btn btn--accent">
                        Записаться на приём
                    </Link>
                }
            />

            <div className={`container ${styles.body}`}>
                <div className={styles.toolbar}>
                    <SearchInput value={query} onChange={setQuery} placeholder="Найти услугу в прайс-листе" label="Поиск по прайс-листу" />
                    {priceList.data && priceList.data.length > 1 && (
                        <div className={styles.chips} role="group" aria-label="Направление">
                            <button
                                type="button"
                                className={`${styles.chip} ${directionId === null ? styles.chipActive : ''}`}
                                aria-pressed={directionId === null}
                                onClick={() => setDirectionId(null)}
                            >
                                Все
                            </button>
                            {priceList.data.map((group) => (
                                <button
                                    key={group.directionId}
                                    type="button"
                                    className={`${styles.chip} ${directionId === group.directionId ? styles.chipActive : ''}`}
                                    aria-pressed={directionId === group.directionId}
                                    onClick={() => setDirectionId(group.directionId)}
                                >
                                    {group.title}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {priceList.error ? (
                    <div className={styles.state}>
                        <p>Не удалось загрузить прайс-лист. Проверьте подключение и попробуйте ещё раз.</p>
                        <button type="button" className="btn btn--primary btn--sm" onClick={priceList.retry}>
                            Повторить
                        </button>
                    </div>
                ) : !priceList.data ? (
                    <div className={styles.skeleton} aria-hidden="true" />
                ) : groups.length === 0 ? (
                    <div className={styles.state}>
                        <p>{filtered ? 'Ничего не нашли — попробуйте изменить запрос.' : 'Прайс-лист пока пуст.'}</p>
                        {filtered && (
                            <button
                                type="button"
                                className="btn btn--ghost btn--sm"
                                onClick={() => {
                                    setQuery('');
                                    setDirectionId(null);
                                }}
                            >
                                Сбросить
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        {filtered && (
                            <p className={styles.summary} aria-live="polite">
                                Найдено: <strong>{total} {pluralize(total, ['услуга', 'услуги', 'услуг'])}</strong>
                            </p>
                        )}
                        <div className={styles.groups}>
                            {groups.map((group) => (
                                <section key={group.directionId} className={styles.group} aria-labelledby={`price-${group.directionId}`}>
                                    <header className={styles.groupHead}>
                                        <h2 id={`price-${group.directionId}`} className={styles.groupTitle}>
                                            {group.title}
                                        </h2>
                                        <Link to={`${ROUTES.directions}/${group.slug}`} className={styles.groupLink}>
                                            О направлении
                                            <Icon name="arrowRight" size={16} strokeWidth={2.2} />
                                        </Link>
                                    </header>
                                    <ul className={styles.list}>
                                        {group.services.map((service) => (
                                            <BookableServiceRow key={service.id} service={service} open={openId === service.id} onToggle={(open) => setOpenId(open ? service.id : null)} />
                                        ))}
                                    </ul>
                                </section>
                            ))}
                        </div>
                    </>
                )}

                <p className={styles.disclaimer}>
                    Цены носят справочный характер и не являются публичной офертой. Точную стоимость подтвердит администратор при записи.
                </p>
            </div>
        </>
    );
};
