import React from 'react';
import styles from './NewsCardSkeleton.module.css';

export const NewsCardSkeleton: React.FC = () => (
    <div className={styles.card} aria-hidden="true">
        <div className={`${styles.block} ${styles.cover}`} />
        <div className={`${styles.block} ${styles.lineShort}`} />
        <div className={`${styles.block} ${styles.line}`} />
        <div className={`${styles.block} ${styles.lineMedium}`} />
    </div>
);
