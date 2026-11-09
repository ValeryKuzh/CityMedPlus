import React, { useMemo, useState } from 'react';
import { Icon } from '@/shared/ui/icon';
import styles from './BookingDialogs.module.css';

interface IServiceOption {
    id: number;
    title: string;
    directionId: number;
    directionTitle: string;
    durationMinutes?: number | null;
}

interface IServicePickerProps {
    services: IServiceOption[];
    /** id выбранной услуги; пустая строка — не выбрана */
    value: string;
    onChange: (id: string) => void;
}

/** Выбор услуги: поиск по названию, фильтр по направлению, список сгруппирован по направлениям. */
export const ServicePicker: React.FC<IServicePickerProps> = ({ services, value, onChange }) => {
    const [query, setQuery] = useState('');
    const [directionId, setDirectionId] = useState<number | null>(null);

    const directions = useMemo(() => {
        const map = new Map<number, string>();
        services.forEach((service) => map.set(service.directionId, service.directionTitle));
        return [...map];
    }, [services]);

    const groups = useMemo(() => {
        const text = query.trim().toLowerCase();
        const map = new Map<number, { title: string; items: IServiceOption[] }>();
        services
            .filter((service) => (directionId === null || service.directionId === directionId) && (!text || service.title.toLowerCase().includes(text)))
            .forEach((service) => {
                const group = map.get(service.directionId) ?? { title: service.directionTitle, items: [] };
                group.items.push(service);
                map.set(service.directionId, group);
            });
        return [...map];
    }, [services, query, directionId]);

    const selected = services.find((service) => String(service.id) === value);

    return (
        <div className={styles.picker}>
            <label className={styles.pickerSearch}>
                <Icon name="search" size={18} />
                <input
                    id="service-search"
                    type="search"
                    className="admin-input"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Найти услугу"
                    aria-label="Поиск услуги"
                />
            </label>

            {directions.length > 1 && (
                <div className={styles.pickerChips} role="group" aria-label="Направление">
                    <button type="button" className={`${styles.preset} ${directionId === null ? styles.presetOn : ''}`} aria-pressed={directionId === null} onClick={() => setDirectionId(null)}>
                        Все
                    </button>
                    {directions.map(([id, title]) => (
                        <button
                            key={id}
                            type="button"
                            className={`${styles.preset} ${directionId === id ? styles.presetOn : ''}`}
                            aria-pressed={directionId === id}
                            onClick={() => setDirectionId(id)}
                        >
                            {title}
                        </button>
                    ))}
                </div>
            )}

            <div className={styles.pickerList} role="listbox" aria-label="Услуги">
                {groups.length === 0 ? (
                    <p className={styles.muted}>Ничего не найдено.</p>
                ) : (
                    groups.map(([id, group]) => (
                        <div key={id}>
                            <div className={styles.pickerGroup}>{group.title}</div>
                            {group.items.map((service) => (
                                <button
                                    key={service.id}
                                    type="button"
                                    role="option"
                                    aria-selected={String(service.id) === value}
                                    className={`${styles.pickerItem} ${String(service.id) === value ? styles.pickerItemOn : ''}`}
                                    onClick={() => onChange(String(service.id))}
                                >
                                    <span>{service.title}</span>
                                    <span className={styles.pickerMeta}>{service.durationMinutes} мин</span>
                                </button>
                            ))}
                        </div>
                    ))
                )}
            </div>

            {selected && (
                <p className={styles.pickerSelected}>
                    Выбрано: <strong>{selected.title}</strong>, {selected.durationMinutes} мин
                </p>
            )}
        </div>
    );
};
