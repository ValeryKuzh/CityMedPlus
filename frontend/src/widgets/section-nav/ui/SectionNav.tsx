import React, { useEffect, useMemo, useRef } from 'react';
import { Icon } from '@/shared/ui/icon';
import { useActiveSection } from '../lib/use-active-section';
import type { SectionNavItem } from '../model/section-nav-item';
import styles from './SectionNav.module.css';

interface ISectionNavProps {
    items: readonly SectionNavItem[];
}

/** Липкая полоса разделов под шапкой: якоря на секции страницы с подсветкой текущей. */
export const SectionNav: React.FC<ISectionNavProps> = ({ items }) => {
    const ids = useMemo(() => items.map((item) => item.id), [items]);
    const activeId = useActiveSection(ids);
    const listRef = useRef<HTMLUListElement>(null);

    // На мобильном прокручиваем полосу так, чтобы активный пункт был виден.
    useEffect(() => {
        const list = listRef.current;
        const active = list?.querySelector<HTMLElement>('[aria-current="true"]');
        if (list && active) {
            list.scrollTo({ left: active.offsetLeft - list.clientWidth / 2 + active.clientWidth / 2, behavior: 'smooth' });
        }
    }, [activeId]);

    return (
        <nav className={styles.nav} aria-label="Разделы страницы">
            <div className={`container ${styles.inner}`}>
                <ul ref={listRef} className={styles.list}>
                    {items.map((item) => {
                        const isActive = activeId === item.id;
                        return (
                            <li key={item.id}>
                                <a
                                    href={`#${item.id}`}
                                    className={`${styles.item} ${isActive ? styles.itemActive : ''}`}
                                    aria-current={isActive ? 'true' : undefined}
                                >
                                    <Icon name={item.icon} size={17} />
                                    {item.title}
                                </a>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </nav>
    );
};
