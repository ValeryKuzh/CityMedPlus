import React from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/shared/ui/icon';
import styles from './DashboardPage.module.css';

interface IKpiTileProps {
    to: string;
    label: string;
    value: string;
    hint: string;
    /** Подсветка, когда нужно действие */
    urgent?: boolean;
    /** Доля 0..100 для полосы под значением */
    progress?: number;
}

export const KpiTile: React.FC<IKpiTileProps> = ({ to, label, value, hint, urgent = false, progress }) => (
    <Link to={to} className={`${styles.tile} ${urgent ? styles.tileUrgent : ''}`}>
        <span className={styles.tileLabel}>
            {label}
            <Icon name="arrowRight" size={16} strokeWidth={2.2} />
        </span>
        <span className={styles.tileValue}>{value}</span>
        {progress !== undefined && (
            <span className={styles.meter} aria-hidden="true">
                <span className={styles.meterFill} style={{ width: `${Math.min(100, progress)}%` }} />
            </span>
        )}
        <span className={styles.tileHint}>{hint}</span>
    </Link>
);
