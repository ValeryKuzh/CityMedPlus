import React from 'react';
import { Link } from 'react-router-dom';
import { formatDuration, formatPrice, type IMedicalService } from '@/entities/catalog';
import { pluralize } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import styles from './CatalogPage.module.css';

interface IServicesTableProps {
    services: IMedicalService[];
    /** Подписывать направление — в режиме «Все услуги» */
    showDirection: boolean;
    busyId: number | null;
    /** Идёт перезагрузка — приглушить строки */
    stale: boolean;
    onToggleVisibility: (service: IMedicalService) => void;
    onDelete: (service: IMedicalService) => void;
}

export const ServicesTable: React.FC<IServicesTableProps> = ({ services, showDirection, busyId, stale, onToggleVisibility, onDelete }) => {
    const hidden = services.filter((service) => !service.isActive).length;

    return (
        <div className={`${styles.table} ${stale ? styles.tableStale : ''}`}>
            <div className={styles.tableHead} aria-hidden="true">
                <span>Услуга</span>
                <span>Время</span>
                <span className={styles.alignRight}>Цена</span>
                <span />
            </div>

            <ul className={styles.rows}>
                {services.map((service) => (
                    <li key={service.id} className={`${styles.row} ${service.isActive ? '' : styles.rowHidden}`}>
                        <Link to={`/services/items/${service.id}`} className={styles.serviceMain}>
                            {showDirection && <span className={styles.serviceDirection}>{service.directionTitle}</span>}
                            <span className={styles.serviceTitle}>
                                {service.title}
                                {!service.isActive && <span className={styles.hiddenBadge}>Скрыта</span>}
                            </span>
                            {service.preparation && (
                                <span className={styles.servicePrep} title={service.preparation}>
                                    <Icon name="info" size={14} />
                                    {service.preparation}
                                </span>
                            )}
                        </Link>

                        <span className={styles.duration}>
                            {service.durationMinutes ? (
                                <>
                                    <Icon name="clock" size={15} />
                                    {formatDuration(service.durationMinutes)}
                                </>
                            ) : (
                                <span className={styles.muted}>—</span>
                            )}
                        </span>

                        <span className={styles.price}>{formatPrice(service.price, service.isPriceFrom)}</span>

                        <div className={styles.rowActions}>
                            <button
                                type="button"
                                className={styles.iconButton}
                                disabled={busyId === service.id}
                                onClick={() => onToggleVisibility(service)}
                                title={service.isActive ? 'Скрыть с сайта' : 'Показать на сайте'}
                                aria-label={`${service.isActive ? 'Скрыть с сайта' : 'Показать на сайте'}: ${service.title}`}
                            >
                                <Icon name={service.isActive ? 'eye' : 'eyeOff'} size={18} strokeWidth={2} />
                            </button>
                            <Link to={`/services/items/${service.id}`} className="btn btn--ghost btn--sm">
                                Изменить
                            </Link>
                            <button
                                type="button"
                                className={`${styles.iconButton} ${styles.iconButtonDanger}`}
                                disabled={busyId === service.id}
                                onClick={() => onDelete(service)}
                                title="Удалить"
                                aria-label={`Удалить: ${service.title}`}
                            >
                                <Icon name="trash" size={18} strokeWidth={2} />
                            </button>
                        </div>
                    </li>
                ))}
            </ul>

            <div className={styles.tableFoot}>
                {services.length} {pluralize(services.length, ['услуга', 'услуги', 'услуг'])}
                {hidden > 0 && ` · скрыто ${hidden}`}
            </div>
        </div>
    );
};
