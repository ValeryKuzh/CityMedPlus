import React from 'react';
import styles from './SectionHeading.module.css';

interface ISectionHeadingProps {
    eyebrow: string;
    title: string;
    description?: string;
    action?: React.ReactNode;
}

export const SectionHeading: React.FC<ISectionHeadingProps> = ({ eyebrow, title, description, action }) => (
    <div className={styles.heading}>
        <div className={styles.text}>
            <span className={styles.eyebrow}>{eyebrow}</span>
            <h2 className={styles.title}>{title}</h2>
            {description && <p className={styles.description}>{description}</p>}
        </div>
        {action && <div className={styles.action}>{action}</div>}
    </div>
);
