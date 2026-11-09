import React from 'react';
import styles from './Switch.module.css';

interface ISwitchProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    /** Подпись справа от переключателя */
    title: string;
    /** Пояснение под подписью */
    hint?: string;
    disabled?: boolean;
}

/** Переключатель «включено / выключено» — единый вид во всех формах админки. */
export const Switch: React.FC<ISwitchProps> = ({ checked, onChange, title, hint, disabled = false }) => (
    <label className={`${styles.switch} ${disabled ? styles.disabled : ''}`}>
        <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} />
        <span className={styles.track} aria-hidden="true" />
        <span className={styles.text}>
            <span className={styles.title}>{title}</span>
            {hint && <span className={styles.hint}>{hint}</span>}
        </span>
    </label>
);
