import React from 'react';
import { Icon } from '@/shared/ui/icon';
import styles from './Banner.module.css';

interface IBannerProps {
    type: 'success' | 'error';
    children: React.ReactNode;
    onClose?: () => void;
}

/** Сообщение об успехе или ошибке над содержимым страницы. */
export const Banner: React.FC<IBannerProps> = ({ type, children, onClose }) => (
    <div className={`${styles.banner} ${type === 'error' ? styles.error : ''}`} role={type === 'error' ? 'alert' : 'status'}>
        <Icon name={type === 'error' ? 'alert' : 'check'} size={18} strokeWidth={2.2} />
        <span className={styles.text}>{children}</span>
        {onClose && (
            <button type="button" className={styles.close} onClick={onClose} aria-label="Закрыть сообщение">
                <Icon name="close" size={16} strokeWidth={2.2} />
            </button>
        )}
    </div>
);
