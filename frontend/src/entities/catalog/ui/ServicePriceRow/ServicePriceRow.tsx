import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/shared/config';
import { Icon } from '@/shared/ui/icon';
import { formatPrice } from '../../lib/format-price';
import type { IMedicalService } from '../../model/medical-service';
import styles from './ServicePriceRow.module.css';

interface IServicePriceRowProps {
    service: IMedicalService;
    /** Показать направление ссылкой — для результатов поиска по всему каталогу */
    showDirection?: boolean;
}

/** Строка прайса: название, памятка по подготовке (если есть), цена и запись, если она есть онлайн. */
export const ServicePriceRow: React.FC<IServicePriceRowProps> = ({ service, showDirection = false }) => (
    <li className={styles.row}>
        <div className={styles.main}>
            {showDirection && (
                <Link to={`${ROUTES.directions}/${service.directionSlug}`} className={styles.direction}>
                    {service.directionTitle}
                </Link>
            )}
            <span className={styles.title}>{service.title}</span>
            {service.preparation && (
                <p className={styles.preparation}>
                    <Icon name="info" size={16} />
                    <span>
                        <strong>Подготовка:</strong> {service.preparation}
                    </span>
                </p>
            )}
        </div>
        <div className={styles.side}>
            <span className={styles.price}>{formatPrice(service.price, service.isPriceFrom)}</span>
            {service.isOnlineBookable && (
                <Link to={`${ROUTES.appointment}?serviceId=${service.id}`} className={styles.book}>
                    Записаться
                </Link>
            )}
        </div>
    </li>
);
