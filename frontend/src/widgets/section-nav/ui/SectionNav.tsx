import React, { useEffect, useRef } from 'react';
import { SITE_SECTIONS, type SiteSectionId } from '@/shared/config';
import { Icon } from '@/shared/ui/icon';
import { useActiveSection } from '../lib/use-active-section';
import styles from './SectionNav.module.css';

interface ISectionNavProps {
    sectionIds: readonly SiteSectionId[];
}

/** Липкая полоса разделов под шапкой: якоря на секции страницы с подсветкой текущей. */
export const SectionNav: React.FC<ISectionNavProps> = ({ sectionIds }) => {
    const activeId = useActiveSection(sectionIds);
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
                    {sectionIds.map((id) => {
                        const section = SITE_SECTIONS[id];
                        const isActive = activeId === id;
                        return (
                            <li key={id}>
                                <a
                                    href={`#${id}`}
                                    className={`${styles.item} ${isActive ? styles.itemActive : ''}`}
                                    aria-current={isActive ? 'true' : undefined}
                                >
                                    <Icon name={section.icon} size={17} />
                                    {section.title}
                                </a>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </nav>
    );
};
