import React from 'react';
import type { SocialLink } from '@/shared/config';
import { BrandIcon } from '@/shared/ui/brand-icon';
import styles from './SocialLinks.module.css';

interface ISocialLinksProps {
    links: SocialLink[];
    /** compact — маленькие иконки (шапка), large — крупные кнопки с подписями (контакты) */
    variant?: 'compact' | 'large';
    /** Светлые иконки для тёмного фона */
    inverted?: boolean;
}

export const SocialLinks: React.FC<ISocialLinksProps> = ({ links, variant = 'compact', inverted = false }) => (
    <ul className={`${styles.list} ${styles[variant]} ${inverted ? styles.inverted : ''}`}>
        {links.map((link) => (
            <li key={link.network}>
                <a
                    href={link.url}
                    className={styles.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label}
                    title={link.label}
                >
                    <BrandIcon name={link.network} size={variant === 'large' ? 24 : 22} />
                    {variant === 'large' && <span className={styles.label}>{link.label}</span>}
                </a>
            </li>
        ))}
    </ul>
);
