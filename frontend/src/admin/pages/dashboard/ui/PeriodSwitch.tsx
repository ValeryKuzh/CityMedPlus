import React from 'react';
import { PERIOD_OPTIONS, type PeriodDays } from '../model/period-days';
import styles from './DashboardPage.module.css';

interface IPeriodSwitchProps {
    value: PeriodDays;
    onChange: (days: PeriodDays) => void;
}

export const PeriodSwitch: React.FC<IPeriodSwitchProps> = ({ value, onChange }) => (
    <div className={styles.periods} role="group" aria-label="Период">
        {PERIOD_OPTIONS.map((option) => (
            <button
                key={option.days}
                type="button"
                className={`${styles.period} ${value === option.days ? styles.periodActive : ''}`}
                aria-pressed={value === option.days}
                onClick={() => onChange(option.days)}
            >
                {option.label}
            </button>
        ))}
    </div>
);
