import React from 'react';
import { Icon } from '@/shared/ui/icon';
import { Field } from '@/admin/shared/ui/field';
import { formStyles } from '@/admin/shared/ui/form-layout';
import { contactKeys } from '../lib/contact-error-keys';
import { fieldProps } from '../lib/field-props';
import type { ContactErrors } from '../model/contact-errors';
import { CONTACTS_LIMITS } from '../model/contacts-limits';
import type { ILocationFormValues } from '../model/location-form-values';
import { PhoneRow } from './PhoneRow';
import styles from './ContactsForm.module.css';

interface ILocationCardProps {
    location: ILocationFormValues;
    position: number;
    errors: ContactErrors;
    checking: boolean;
    onChange: (location: ILocationFormValues) => void;
    onSetMain: () => void;
    onRemove: () => void;
}

export const LocationCard: React.FC<ILocationCardProps> = ({ location, position, errors, checking, onChange, onSetMain, onRemove }) => {
    const key = (field: string) => contactKeys.location(location.id, field);
    const update = (patch: Partial<ILocationFormValues>) => onChange({ ...location, ...patch });
    const phonesError = errors[key('phones')];

    return (
        <section className={styles.location} aria-label={`Помещение ${position}`} data-location-id={location.id}>
            <header className={styles.locationHead}>
                <h3 className={styles.locationTitle}>
                    {position}. {location.title.trim() || 'Новое помещение'}
                </h3>
                <label className={styles.mainRadio}>
                    <input type="radio" name="main-location" checked={location.isMain} onChange={onSetMain} />
                    Главное помещение
                </label>
                <button type="button" className="btn btn--danger btn--sm" disabled={checking} onClick={onRemove}>
                    <Icon name="trash" size={16} strokeWidth={2} />
                    {checking ? 'Проверяем…' : 'Удалить'}
                </button>
            </header>

            <div className={formStyles.grid2}>
                <Field label="Название" htmlFor={key('title')} required hint="Например, «Помещение 52»" error={errors[key('title')]}>
                    <input {...fieldProps(key('title'), errors)} value={location.title} maxLength={100} onChange={(e) => update({ title: e.target.value })} />
                </Field>
                <Field label="Коротко" htmlFor={key('shortTitle')} required hint="Для тесных мест, например «пом. 52»" error={errors[key('shortTitle')]}>
                    <input {...fieldProps(key('shortTitle'), errors)} value={location.shortTitle} maxLength={50} onChange={(e) => update({ shortTitle: e.target.value })} />
                </Field>
                <Field label="Режим работы" htmlFor={key('hours')} required error={errors[key('hours')]}>
                    <input {...fieldProps(key('hours'), errors)} value={location.hours} maxLength={200} onChange={(e) => update({ hours: e.target.value })} />
                </Field>
                <Field label="Как найти" htmlFor={key('note')} hint="Вход, этаж, ориентир" error={errors[key('note')]}>
                    <input {...fieldProps(key('note'), errors)} value={location.note} maxLength={300} onChange={(e) => update({ note: e.target.value })} />
                </Field>
            </div>

            <fieldset className={styles.list}>
                <legend className={styles.legend}>Телефоны</legend>
                {location.phones.map((phone, index) => (
                    <PhoneRow
                        key={index}
                        locationId={location.id}
                        index={index}
                        phone={phone}
                        errors={errors}
                        onChange={(next) => update({ phones: location.phones.map((item, i) => (i === index ? next : item)) })}
                        onRemove={() => update({ phones: location.phones.filter((_, i) => i !== index) })}
                    />
                ))}
                {phonesError && (
                    <p className={styles.listError} role="alert">
                        {phonesError}
                    </p>
                )}
                <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    disabled={location.phones.length >= CONTACTS_LIMITS.phonesPerLocation}
                    onClick={() => update({ phones: [...location.phones, { number: '', kind: 'city', messengers: [] }] })}
                >
                    <Icon name="plus" size={16} strokeWidth={2.4} />
                    Добавить телефон
                </button>
            </fieldset>
        </section>
    );
};
