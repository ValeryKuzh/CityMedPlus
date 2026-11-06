import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DoctorCard, DoctorCardSkeleton, doctorApi } from '@/entities/doctor';
import { pluralize, useAsyncData, useDebouncedValue } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { DoctorsFilters } from './DoctorsFilters';
import styles from './DoctorsCatalog.module.css';

const SKELETON_COUNT = 8;

/** Каталог врачей с поиском и фильтром по направлению. Фильтры хранятся в URL (?q=…&specialty=…). */
export const DoctorsCatalog: React.FC = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const search = searchParams.get('q') ?? '';
    const specialtyParam = Number(searchParams.get('specialty'));
    const specialtyId = Number.isInteger(specialtyParam) && specialtyParam > 0 ? specialtyParam : undefined;

    const debouncedSearch = useDebouncedValue(search.trim(), 300);

    const specialties = useAsyncData('specialties', () => doctorApi.getSpecialties());
    const doctors = useAsyncData(`doctors:${specialtyId ?? ''}:${debouncedSearch}`, () =>
        doctorApi.getDoctors({ specialtyId, search: debouncedSearch }),
    );

    const updateParam = (key: string, value?: string) => {
        setSearchParams(
            (params) => {
                if (value) {
                    params.set(key, value);
                } else {
                    params.delete(key);
                }
                return params;
            },
            { replace: true },
        );
    };

    const resetFilters = () => setSearchParams({}, { replace: true });

    const list = doctors.data;
    const hasFilters = Boolean(search || specialtyId);
    const countLabel = useMemo(() => {
        if (!list) return '';
        return `${list.length} ${pluralize(list.length, ['специалист', 'специалиста', 'специалистов'])}`;
    }, [list]);

    return (
        <div className={styles.catalog}>
            <DoctorsFilters
                search={search}
                onSearchChange={(value) => updateParam('q', value)}
                specialties={specialties.data ?? []}
                specialtyId={specialtyId}
                onSpecialtyChange={(id) => updateParam('specialty', id ? String(id) : undefined)}
            />

            <div className={styles.summary} aria-live="polite">
                {list && !doctors.error && (
                    <span>
                        {hasFilters ? 'Найдено' : 'В команде'}: <strong>{countLabel}</strong>
                    </span>
                )}
                {doctors.isLoading && list && <span className={styles.updating}>Обновляем…</span>}
            </div>

            {doctors.error ? (
                <div className={styles.state}>
                    <span className={`${styles.stateIcon} ${styles.stateIconError}`}>
                        <Icon name="alert" size={28} />
                    </span>
                    <h2 className={styles.stateTitle}>Не удалось загрузить специалистов</h2>
                    <p className={styles.stateText}>Проверьте подключение к интернету и попробуйте ещё раз.</p>
                    <button type="button" className="btn btn--primary btn--sm" onClick={doctors.retry}>
                        Повторить
                    </button>
                </div>
            ) : !list ? (
                <ul className={styles.grid} aria-busy="true" aria-label="Загрузка специалистов">
                    {Array.from({ length: SKELETON_COUNT }, (_, index) => (
                        <li key={index}>
                            <DoctorCardSkeleton />
                        </li>
                    ))}
                </ul>
            ) : list.length === 0 ? (
                <div className={styles.state}>
                    <span className={styles.stateIcon}>
                        <Icon name="search" size={28} />
                    </span>
                    <h2 className={styles.stateTitle}>Никого не нашли</h2>
                    <p className={styles.stateText}>Попробуйте изменить запрос или выбрать другое направление.</p>
                    {hasFilters && (
                        <button type="button" className="btn btn--ghost btn--sm" onClick={resetFilters}>
                            Сбросить фильтры
                        </button>
                    )}
                </div>
            ) : (
                <ul className={`${styles.grid} ${doctors.isLoading ? styles.gridStale : ''}`}>
                    {list.map((doctor, index) => (
                        <li key={doctor.id} className={styles.item} style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}>
                            <DoctorCard doctor={doctor} eager={index < 4} />
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};
