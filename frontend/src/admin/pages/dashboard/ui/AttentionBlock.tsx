import React from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/shared/ui/icon';
import type { IAttentionItem } from '../model/attention-item';
import styles from './DashboardPage.module.css';

export const AttentionBlock: React.FC<{ items: IAttentionItem[] }> = ({ items }) => (
    <section className={styles.card} aria-labelledby="attention-title">
        <h2 id="attention-title" className={styles.cardTitle}>
            Требует внимания
        </h2>
        {items.length === 0 ? (
            <p className={styles.allDone}>
                <Icon name="check" size={20} strokeWidth={2.4} />
                Всё обработано
            </p>
        ) : (
            <ul className={styles.attention}>
                {items.map((item) => (
                    <li key={item.key}>
                        <Link to={item.to} className={`${styles.attentionItem} ${item.urgent ? styles.attentionUrgent : ''}`}>
                            <Icon name={item.urgent ? 'alert' : 'clock'} size={18} strokeWidth={2.2} />
                            <span className={styles.attentionText}>{item.text}</span>
                            <Icon name="arrowRight" size={16} strokeWidth={2.2} />
                        </Link>
                    </li>
                ))}
            </ul>
        )}
    </section>
);
