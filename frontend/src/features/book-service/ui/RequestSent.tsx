import React from 'react';
import { Icon } from '@/shared/ui/icon';
import styles from './BookService.module.css';

/** Заявка принята. */
export const RequestSent: React.FC = () => (
    <div className={styles.notice}>
        <Icon name="check" size={22} strokeWidth={2.4} />
        <div>
            <strong>Заявка отправлена</strong>
            <p className={styles.muted}>Менеджер вам перезвонит.</p>
        </div>
    </div>
);
