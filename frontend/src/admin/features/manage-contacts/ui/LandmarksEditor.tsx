import React from 'react';
import { Icon } from '@/shared/ui/icon';
import { Field } from '@/admin/shared/ui/field';
import { contactKeys } from '../lib/contact-error-keys';
import { fieldProps } from '../lib/field-props';
import type { ContactErrors } from '../model/contact-errors';
import { CONTACTS_LIMITS } from '../model/contacts-limits';
import styles from './ContactsForm.module.css';

interface ILandmarksEditorProps {
    landmarks: string[];
    errors: ContactErrors;
    onChange: (landmarks: string[]) => void;
}

/** Ориентиры, по которым здание легко найти: список строк с добавлением и удалением. */
export const LandmarksEditor: React.FC<ILandmarksEditorProps> = ({ landmarks, errors, onChange }) => (
    <fieldset className={styles.list}>
        <legend className={styles.legend}>Ориентиры</legend>
        <p className={styles.legendHint}>Как найти здание на месте, например «Через дорогу школа № 2».</p>
        {landmarks.map((landmark, index) => {
            const id = contactKeys.landmark(index);
            return (
                <div key={index} className={styles.listRow}>
                    <Field label={`Ориентир ${index + 1}`} htmlFor={id} error={errors[id]}>
                        <input
                            {...fieldProps(id, errors)}
                            value={landmark}
                            maxLength={200}
                            onChange={(e) => onChange(landmarks.map((item, i) => (i === index ? e.target.value : item)))}
                        />
                    </Field>
                    <button type="button" className={styles.iconButton} onClick={() => onChange(landmarks.filter((_, i) => i !== index))} aria-label={`Удалить ориентир ${index + 1}`}>
                        <Icon name="trash" size={18} strokeWidth={2} />
                    </button>
                </div>
            );
        })}
        {errors.landmarks && (
            <p className={styles.listError} role="alert">
                {errors.landmarks}
            </p>
        )}
        <button
            type="button"
            className="btn btn--ghost btn--sm"
            disabled={landmarks.length >= CONTACTS_LIMITS.landmarks}
            onClick={() => onChange([...landmarks, ''])}
        >
            <Icon name="plus" size={16} strokeWidth={2.4} />
            Добавить ориентир
        </button>
    </fieldset>
);
