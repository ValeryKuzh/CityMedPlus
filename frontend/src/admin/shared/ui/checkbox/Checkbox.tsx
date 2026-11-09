import React from 'react';
import styles from './Checkbox.module.css';

interface ICheckboxProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    /** Подпись справа от флажка */
    children: React.ReactNode;
    /** Пояснение под подписью */
    hint?: React.ReactNode;
    disabled?: boolean;
}

/** Флажок «да / нет» — единый вид во всех формах админки. */
export const Checkbox: React.FC<ICheckboxProps> = ({ checked, onChange, children, hint, disabled = false }) => (
    <label className={`${styles.checkbox} ${disabled ? styles.disabled : ''}`}>
        <input type="checkbox" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} />
        <span className={styles.box} aria-hidden="true">
            <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="m3.5 8.5 3 3 6-7" />
            </svg>
        </span>
        <span className={styles.text}>
            <span className={styles.label}>{children}</span>
            {hint && <span className={styles.hint}>{hint}</span>}
        </span>
    </label>
);
