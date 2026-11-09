import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/shared/config';
import { Icon } from '@/shared/ui/icon';
import { formatDuration } from '../../lib/format-duration';
import { formatPrice } from '../../lib/format-price';
import type { IMedicalService } from '../../model/medical-service';
import styles from './ServicePriceRow.module.css';

interface IServicePriceRowProps {
    service: IMedicalService;
    /** Показать направление ссылкой — для результатов поиска по всему каталогу */
    showDirection?: boolean;
    /**
     * Кнопка справа вместо ссылки «Записаться» на страницу записи — например, запись прямо в строке.
     * null — без кнопки.
     */
    action?: React.ReactNode;
    /** Строка раскрыта: под ней показывается children */
    expanded?: boolean;
    children?: React.ReactNode;
    id?: string;
}

/** Строка прайса: название, длительность, памятка по подготовке, цена и кнопка заявки, если услугу можно заказать через сайт. */
export const ServicePriceRow: React.FC<IServicePriceRowProps> = ({ service, showDirection = false, action, expanded = false, children, id }) => (
    <li id={id} className={`${styles.row} ${expanded ? styles.rowExpanded : ''}`}>
        <div className={styles.head}>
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
                <div className={styles.facts}>
                    {service.durationMinutes ? (
                        <span className={styles.duration}>
                            <Icon name="clock" size={14} strokeWidth={2.2} />
                            {formatDuration(service.durationMinutes)}
                        </span>
                    ) : null}
                    <span className={styles.price}>{formatPrice(service.price, service.isPriceFrom)}</span>
                </div>
                {action !== undefined
                    ? action
                    : service.isOnlineBookable && (
                          <Link to={`${ROUTES.appointment}?serviceId=${service.id}`} className={styles.book}>
                              <Icon name="calendar" size={16} strokeWidth={2.2} />
                              Записаться
                          </Link>
                      )}
            </div>
        </div>
        {expanded && children && <div className={styles.extra}>{children}</div>}
    </li>
);
