import React from 'react';
import { Link } from 'react-router-dom';
import { getDirectionIcon, type IDirection } from '@/entities/catalog';
import { Icon } from '@/shared/ui/icon';
import styles from './CatalogPage.module.css';

interface IDirectionsNavProps {
    directions: IDirection[];
    /** Число услуг по направлению, включая скрытые */
    totals: Map<number, number>;
    totalServices: number;
    selectedId: number | null;
    onSelect: (id: number | null) => void;
}

/** Список направлений в порядке каталога на сайте. */
export const DirectionsNav: React.FC<IDirectionsNavProps> = ({ directions, totals, totalServices, selectedId, onSelect }) => (
    <aside className={styles.nav}>
        <div className={styles.navHead}>
            <span className={styles.navTitle}>Направления</span>
            <Link to="/services/directions/new" className={styles.navAdd} title="Новое направление" aria-label="Новое направление">
                <Icon name="plus" size={18} strokeWidth={2.4} />
            </Link>
        </div>

        <ul className={styles.navList}>
            <li>
                <button
                    type="button"
                    className={`${styles.navItem} ${selectedId === null ? styles.navItemActive : ''}`}
                    aria-current={selectedId === null ? 'true' : undefined}
                    onClick={() => onSelect(null)}
                >
                    <span className={styles.navIcon}>
                        <Icon name="clipboard" size={18} />
                    </span>
                    <span className={styles.navName}>Все услуги</span>
                    <span className={styles.navCount}>{totalServices}</span>
                </button>
            </li>
            {directions.map((direction) => (
                <li key={direction.id}>
                    <button
                        type="button"
                        className={`${styles.navItem} ${selectedId === direction.id ? styles.navItemActive : ''} ${direction.isActive ? '' : styles.navItemHidden}`}
                        aria-current={selectedId === direction.id ? 'true' : undefined}
                        onClick={() => onSelect(direction.id)}
                    >
                        <span className={styles.navIcon}>
                            <Icon name={getDirectionIcon(direction.slug)} size={18} />
                        </span>
                        <span className={styles.navName}>
                            {direction.title}
                            {!direction.isActive && <span className={styles.navHidden}>скрыто</span>}
                        </span>
                        <span className={styles.navCount}>{totals.get(direction.id) ?? 0}</span>
                    </button>
                </li>
            ))}
        </ul>

        {directions.length === 0 && (
            <Link to="/services/directions/new" className={`btn btn--accent btn--sm ${styles.navCreate}`}>
                Создать направление
            </Link>
        )}
    </aside>
);
