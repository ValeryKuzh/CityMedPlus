import React from 'react';
import { Link } from 'react-router-dom';
import { SITE_SECTIONS } from '@/shared/config';
import { Icon } from '@/shared/ui/icon';
import type { ShowcaseItem } from '../model/showcase-item';
import styles from './ShowcaseSection.module.css';

interface IShowcaseSectionProps {
    item: ShowcaseItem;
    /** Первая секция грузит фото сразу, остальные — лениво */
    eager?: boolean;
}

const ALIGN_CLASS: Record<ShowcaseItem['align'], string> = {
    left: styles.alignLeft,
    right: styles.alignRight,
};

export const ShowcaseSection: React.FC<IShowcaseSectionProps> = ({ item, eager = false }) => {
    const section = SITE_SECTIONS[item.sectionId];
    const className = `${styles.section} ${ALIGN_CLASS[item.align]}`;

    return (
        <section id={section.id} className={className} aria-labelledby={`${section.id}-title`}>
            <picture className={styles.media}>
                {item.imageMobile && <source media="(max-width: 640px)" srcSet={item.imageMobile} />}
                <img
                    src={item.image}
                    alt=""
                    className={styles.image}
                    style={item.focus ? { objectPosition: item.focus } : undefined}
                    loading={eager ? 'eager' : 'lazy'}
                    decoding="async"
                />
            </picture>
            <span className={styles.shade} aria-hidden="true" />

            {item.emblem && (
                <span className={item.align === 'right' ? `${styles.emblem} ${styles.emblemLeft}` : styles.emblem} aria-hidden="true">
                    <span className={`${styles.ring} ${styles.ring1}`} />
                    <span className={`${styles.ring} ${styles.ring2}`} />
                    <span className={`${styles.ring} ${styles.ring3}`} />
                    <span className={styles.emblemCircle}>
                        <img src="/icon.svg" alt="" />
                    </span>
                </span>
            )}

            <div className={styles.content}>
                <div className={styles.text}>
                    <span className={styles.eyebrow}>
                        <Icon name={section.icon} size={18} />
                        {section.title}
                    </span>
                    <h2 id={`${section.id}-title`} className={styles.title}>
                        {item.title}
                    </h2>
                    <p className={styles.subtitle}>{item.subtitle}</p>

                    <div className={styles.links}>
                        {/* Растянутая ссылка: клик по любой точке секции ведёт в раздел */}
                        <Link to={section.path} className={`${styles.link} ${styles.primary}`}>
                            Подробнее
                            <Icon name="arrowRight" size={18} strokeWidth={2.2} />
                        </Link>
                        {item.secondary && (
                            <Link to={item.secondary.to} className={`${styles.link} ${styles.secondary}`}>
                                {item.secondary.label}
                                <Icon name="arrowRight" size={18} strokeWidth={2.2} />
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};
