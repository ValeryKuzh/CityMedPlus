import React from 'react';
import { Icon } from '@/shared/ui/icon';
import styles from './SearchInput.module.css';

interface ISearchInputProps {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    /** Подпись для экранных дикторов */
    label: string;
    autoFocus?: boolean;
}

/** Крупное поле поиска с кнопкой очистки. */
export const SearchInput: React.FC<ISearchInputProps> = ({ value, onChange, placeholder, label, autoFocus = false }) => (
    <label className={styles.search}>
        <Icon name="search" size={20} className={styles.icon} />
        <input
            type="search"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={placeholder}
            aria-label={label}
            maxLength={100}
            autoFocus={autoFocus}
        />
        {value && (
            <button type="button" className={styles.clear} onClick={() => onChange('')} aria-label="Очистить поиск">
                <Icon name="close" size={16} strokeWidth={2.2} />
            </button>
        )}
    </label>
);
