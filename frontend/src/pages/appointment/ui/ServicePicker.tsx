import React, { useMemo, useState } from 'react';
import { formatPrice, searchServices, type IPriceListGroup } from '@/entities/catalog';
import { Icon } from '@/shared/ui/icon';
import { SearchInput } from '@/shared/ui/search-input';
import styles from './AppointmentPage.module.css';

interface IServicePickerProps {
    /** Разделы прайса только с услугами, на которые есть онлайн-запись */
    groups: IPriceListGroup[];
    onSelect: (serviceId: number) => void;
}

/** Шаг 1: выбор услуги с поиском. */
export const ServicePicker: React.FC<IServicePickerProps> = ({ groups, onSelect }) => {
    const [query, setQuery] = useState('');

    const visible = useMemo(() => {
        if (!query.trim()) return groups;
        return groups
            .map((group) => ({ ...group, services: searchServices(group.services, query) }))
            .filter((group) => group.services.length > 0);
    }, [groups, query]);

    if (groups.length === 0) {
        return <p className={styles.muted}>Онлайн-запись на эти услуги пока недоступна — позвоните нам, и администратор запишет вас.</p>;
    }

    return (
        <div className={styles.picker}>
            <SearchInput value={query} onChange={setQuery} placeholder="Например: консультация кардиолога, УЗИ" label="Поиск услуги" />
            {visible.length === 0 ? (
                <p className={styles.muted}>Ничего не нашли — попробуйте сформулировать иначе.</p>
            ) : (
                visible.map((group) => (
                    <section key={group.directionId} className={styles.serviceGroup}>
                        <h3 className={styles.serviceGroupTitle}>{group.title}</h3>
                        <ul className={styles.serviceList}>
                            {group.services.map((service) => (
                                <li key={service.id}>
                                    <button type="button" className={styles.serviceOption} onClick={() => onSelect(service.id)}>
                                        <span className={styles.serviceOptionTitle}>{service.title}</span>
                                        <span className={styles.serviceOptionPrice}>{formatPrice(service.price, service.isPriceFrom)}</span>
                                        <Icon name="arrowRight" size={18} strokeWidth={2.2} />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))
            )}
        </div>
    );
};
