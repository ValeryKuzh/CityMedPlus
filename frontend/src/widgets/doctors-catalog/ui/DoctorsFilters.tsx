import React from 'react';
import type { ISpecialty } from '@/entities/doctor';
import { Icon } from '@/shared/ui/icon';
import styles from './DoctorsFilters.module.css';

interface IDoctorsFiltersProps {
    search: string;
    onSearchChange: (value: string) => void;
    specialties: ISpecialty[];
    specialtyId?: number;
    onSpecialtyChange: (id?: number) => void;
}

export const DoctorsFilters: React.FC<IDoctorsFiltersProps> = ({
    search,
    onSearchChange,
    specialties,
    specialtyId,
    onSpecialtyChange,
}) => (
    <div className={styles.filters}>
        <label className={styles.search}>
            <Icon name="search" size={20} className={styles.searchIcon} />
            <input
                type="search"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Поиск по ФИО или должности"
                aria-label="Поиск специалиста"
                maxLength={100}
            />
            {search && (
                <button type="button" className={styles.clear} onClick={() => onSearchChange('')} aria-label="Очистить поиск">
                    <Icon name="close" size={16} strokeWidth={2.2} />
                </button>
            )}
        </label>

        <div className={styles.chips} role="group" aria-label="Направление">
            <button
                type="button"
                className={`${styles.chip} ${specialtyId === undefined ? styles.chipActive : ''}`}
                aria-pressed={specialtyId === undefined}
                onClick={() => onSpecialtyChange(undefined)}
            >
                Все специалисты
            </button>
            {specialties.map((specialty) => (
                <button
                    key={specialty.id}
                    type="button"
                    className={`${styles.chip} ${specialtyId === specialty.id ? styles.chipActive : ''}`}
                    aria-pressed={specialtyId === specialty.id}
                    onClick={() => onSpecialtyChange(specialty.id)}
                >
                    {specialty.name}
                </button>
            ))}
        </div>
    </div>
);
