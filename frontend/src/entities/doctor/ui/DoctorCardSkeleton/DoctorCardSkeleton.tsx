import React from 'react';
import styles from './DoctorCardSkeleton.module.css';

export const DoctorCardSkeleton: React.FC = () => (
    <div className={styles.card} aria-hidden="true">
        <div className={`${styles.block} ${styles.photo}`} />
        <div className={`${styles.block} ${styles.lineShort}`} />
        <div className={`${styles.block} ${styles.line}`} />
        <div className={`${styles.block} ${styles.lineMedium}`} />
    </div>
);
