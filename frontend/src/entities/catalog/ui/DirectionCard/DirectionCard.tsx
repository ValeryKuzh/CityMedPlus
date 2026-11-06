import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/shared/config';
import { pluralize } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { formatPrice } from '../../lib/format-price';
import { getDirectionIcon } from '../../lib/get-direction-icon';
import type { IDirection } from '../../model/direction';
import styles from './DirectionCard.module.css';

interface IDirectionCardProps {
    direction: IDirection;
}

/** Карточка направления в каталоге: вся карточка — ссылка на страницу направления. */
export const DirectionCard: React.FC<IDirectionCardProps> = ({ direction }) => (
    <Link to={`${ROUTES.directions}/${direction.slug}`} className={styles.card}>
        <span className={styles.icon} aria-hidden="true">
            <Icon name={getDirectionIcon(direction.slug)} size={26} />
        </span>
        <span className={styles.title}>{direction.title}</span>
        {direction.description && <span className={styles.description}>{direction.description}</span>}
        <span className={styles.footer}>
            <span className={styles.meta}>
                <span>
                    {direction.servicesCount} {pluralize(direction.servicesCount, ['услуга', 'услуги', 'услуг'])}
                </span>
                {direction.minPrice != null && <span className={styles.price}>{formatPrice(direction.minPrice, true)}</span>}
            </span>
            <span className={styles.arrow} aria-hidden="true">
                <Icon name="arrowUpRight" size={18} strokeWidth={2.2} />
            </span>
        </span>
    </Link>
);
