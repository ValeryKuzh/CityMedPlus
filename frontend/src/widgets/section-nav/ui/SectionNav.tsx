import React, { useMemo } from 'react';
import { useActiveSection } from '@/shared/lib';
import type { SectionNavItem } from '../model/section-nav-item';
import styles from './SectionNav.module.css';

interface ISectionNavProps {
    items: readonly SectionNavItem[];
}

/**
 * Навигатор по секциям главной: вертикальные точки у правого края экрана.
 * Не повторяет меню шапки — показывает, где вы на странице; подпись с названием видна при наведении.
 * Появляется, когда пролистали первый экран.
 */
export const SectionNav: React.FC<ISectionNavProps> = ({ items }) => {
    const ids = useMemo(() => items.map((item) => item.id), [items]);
    const activeId = useActiveSection(ids);

    return (
        <nav className={`${styles.rail} ${activeId ? styles.railVisible : ''}`} aria-label="Разделы страницы">
            <ul className={styles.list}>
                {items.map((item) => {
                    const isActive = activeId === item.id;
                    return (
                        <li key={item.id}>
                            <a
                                href={`#${item.id}`}
                                className={`${styles.item} ${isActive ? styles.itemActive : ''}`}
                                aria-current={isActive ? 'true' : undefined}
                            >
                                <span className={styles.label}>{item.title}</span>
                                <span className={styles.dot} aria-hidden="true" />
                            </a>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
};
