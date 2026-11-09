import React from 'react';
import { Field } from '@/admin/shared/ui/field';
import { formStyles } from '@/admin/shared/ui/form-layout';
import { fieldProps } from '../lib/field-props';
import type { ContactErrors } from '../model/contact-errors';
import type { IContactsFormValues } from '../model/contacts-form-values';
import { LandmarksEditor } from './LandmarksEditor';

interface IGeneralCardProps {
    values: IContactsFormValues;
    errors: ContactErrors;
    onChange: (patch: Partial<IContactsFormValues>) => void;
}

export const GeneralCard: React.FC<IGeneralCardProps> = ({ values, errors, onChange }) => (
    <section className={formStyles.card} aria-labelledby="general-title">
        <h2 id="general-title" className={formStyles.cardTitle}>
            Общее
        </h2>
        <div className={formStyles.grid2}>
            <Field label="Город" htmlFor="city" required error={errors.city}>
                <input {...fieldProps('city', errors)} value={values.city} maxLength={100} onChange={(e) => onChange({ city: e.target.value })} autoComplete="off" />
            </Field>
            <Field label="Улица и дом" htmlFor="street" required error={errors.street}>
                <input {...fieldProps('street', errors)} value={values.street} maxLength={200} onChange={(e) => onChange({ street: e.target.value })} autoComplete="off" />
            </Field>
            <Field label="Эл. почта" htmlFor="email" required error={errors.email}>
                <input {...fieldProps('email', errors)} type="email" value={values.email} maxLength={200} onChange={(e) => onChange({ email: e.target.value })} autoComplete="off" />
            </Field>
            <Field label="Режим работы" htmlFor="hours" required hint="Общий, для шапки сайта" error={errors.hours}>
                <input {...fieldProps('hours', errors)} value={values.hours} maxLength={200} onChange={(e) => onChange({ hours: e.target.value })} />
            </Field>
            <Field label="Широта" htmlFor="lat" required hint="Метка на карте и маршрут" error={errors.lat}>
                <input {...fieldProps('lat', errors)} inputMode="decimal" value={values.lat} onChange={(e) => onChange({ lat: e.target.value })} />
            </Field>
            <Field label="Долгота" htmlFor="lon" required error={errors.lon}>
                <input {...fieldProps('lon', errors)} inputMode="decimal" value={values.lon} onChange={(e) => onChange({ lon: e.target.value })} />
            </Field>
        </div>
        <LandmarksEditor landmarks={values.landmarks} errors={errors} onChange={(landmarks) => onChange({ landmarks })} />
    </section>
);
