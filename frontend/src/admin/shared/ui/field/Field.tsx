import React from 'react';
import styles from './Field.module.css';

interface IFieldProps {
    label: string;
    /** id поля ввода — связывает подпись и ошибку с ним */
    htmlFor: string;
    required?: boolean;
    hint?: string;
    error?: string;
    children: React.ReactNode;
}

/** Подпись, подсказка и ошибка вокруг поля ввода. */
export const Field: React.FC<IFieldProps> = ({ label, htmlFor, required = false, hint, error, children }) => (
    <div className={styles.field}>
        <label htmlFor={htmlFor} className={styles.label}>
            {label}
            {required && (
                <span className={styles.required} aria-hidden="true">
                    *
                </span>
            )}
        </label>
        {children}
        {error ? (
            <span id={`${htmlFor}-error`} className={styles.error} role="alert">
                {error}
            </span>
        ) : (
            hint && <span className={styles.hint}>{hint}</span>
        )}
    </div>
);
