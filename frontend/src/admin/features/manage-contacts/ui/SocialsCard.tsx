import React from 'react';
import { Icon } from '@/shared/ui/icon';
import { Field } from '@/admin/shared/ui/field';
import { formStyles } from '@/admin/shared/ui/form-layout';
import { contactKeys } from '../lib/contact-error-keys';
import { fieldProps } from '../lib/field-props';
import type { ContactErrors } from '../model/contact-errors';
import { SOCIAL_NETWORK_OPTIONS } from '../model/contact-options';
import { CONTACTS_LIMITS } from '../model/contacts-limits';
import type { ISocialFormValues } from '../model/social-form-values';
import styles from './ContactsForm.module.css';

interface ISocialsCardProps {
    socials: ISocialFormValues[];
    errors: ContactErrors;
    onChange: (socials: ISocialFormValues[]) => void;
}

export const SocialsCard: React.FC<ISocialsCardProps> = ({ socials, errors, onChange }) => {
    const update = (index: number, patch: Partial<ISocialFormValues>) => onChange(socials.map((item, i) => (i === index ? { ...item, ...patch } : item)));

    return (
        <section className={formStyles.card} aria-labelledby="socials-title">
            <h2 id="socials-title" className={formStyles.cardTitle}>
                Соцсети
            </h2>
            {socials.length === 0 && <p className={formStyles.note}>Ссылок пока нет.</p>}
            {socials.map((social, index) => {
                const urlId = contactKeys.social(index, 'url');
                const labelId = contactKeys.social(index, 'label');
                return (
                    <div key={index} className={styles.social}>
                        <Field label="Сеть" htmlFor={contactKeys.social(index, 'network')}>
                            <select
                                id={contactKeys.social(index, 'network')}
                                className="admin-input"
                                value={social.network}
                                onChange={(e) => update(index, { network: e.target.value })}
                            >
                                {SOCIAL_NETWORK_OPTIONS.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="Ссылка" htmlFor={urlId} required error={errors[urlId]}>
                            <input {...fieldProps(urlId, errors)} type="url" value={social.url} maxLength={500} placeholder="https://" onChange={(e) => update(index, { url: e.target.value })} />
                        </Field>
                        <Field label="Подпись" htmlFor={labelId} required hint="Читают экранные дикторы" error={errors[labelId]}>
                            <input {...fieldProps(labelId, errors)} value={social.label} maxLength={100} onChange={(e) => update(index, { label: e.target.value })} />
                        </Field>
                        <button type="button" className={styles.iconButton} onClick={() => onChange(socials.filter((_, i) => i !== index))} aria-label={`Удалить ссылку ${index + 1}`}>
                            <Icon name="trash" size={18} strokeWidth={2} />
                        </button>
                    </div>
                );
            })}
            {errors.socials && (
                <p className={styles.listError} role="alert">
                    {errors.socials}
                </p>
            )}
            <div>
                <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    disabled={socials.length >= CONTACTS_LIMITS.socials}
                    onClick={() => onChange([...socials, { network: 'instagram', url: '', label: '' }])}
                >
                    <Icon name="plus" size={16} strokeWidth={2.4} />
                    Добавить ссылку
                </button>
            </div>
        </section>
    );
};
