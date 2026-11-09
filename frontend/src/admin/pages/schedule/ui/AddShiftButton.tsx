import React from 'react';
import { Icon } from '@/shared/ui/icon';
import styles from './SchedulePage.module.css';

interface IAddShiftButtonProps {
    label: string;
    onClick: () => void;
}

/** «+» в клетке недели: появляется при наведении. */
export const AddShiftButton: React.FC<IAddShiftButtonProps> = ({ label, onClick }) => (
    <button type="button" className={styles.add} onClick={onClick} aria-label={label}>
        <Icon name="plus" size={16} strokeWidth={2.4} />
    </button>
);
