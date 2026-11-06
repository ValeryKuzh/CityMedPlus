import React, { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { ISpecialty } from '@/entities/doctor';
import { Icon } from '@/shared/ui/icon';
import { Field } from '@/admin/shared/ui/field';
import { DOCTOR_LIMITS, QUALIFICATION_OPTIONS, validateDoctorForm } from '../model/doctor-form';
import type { DoctorFormErrors, DoctorFormField } from '../model/doctor-form-field';
import type { IDoctorFormValues } from '../model/doctor-form-values';
import { PhotoPicker } from './PhotoPicker';
import styles from './DoctorForm.module.css';

interface IDoctorFormProps {
    initialValues: IDoctorFormValues;
    specialties: ISpecialty[];
    /** Новый врач — без переключателя «показывать на сайте» (новые всегда видны) */
    isNew: boolean;
    submitting: boolean;
    /** Ошибки полей с сервера (400) */
    serverErrors: DoctorFormErrors;
    onSubmit: (values: IDoctorFormValues) => void;
    onCancel: () => void;
    /** Есть только у сохранённого специалиста */
    onDelete?: () => void;
    /** Карточка «Где принимает» (кабинет из Booking API) — сохраняется вместе с формой */
    roomSection?: React.ReactNode;
}

export const DoctorForm: React.FC<IDoctorFormProps> = ({
    initialValues,
    specialties,
    isNew,
    submitting,
    serverErrors,
    onSubmit,
    onCancel,
    onDelete,
    roomSection,
}) => {
    const [values, setValues] = useState(initialValues);
    const [errors, setErrors] = useState<DoctorFormErrors>({});
    const [submitted, setSubmitted] = useState(false);

    // Серверная ошибка поля показывается, пока его не начали править
    const errorOf = (field: DoctorFormField) => errors[field] ?? serverErrors[field];

    const update = <K extends DoctorFormField>(field: K, value: IDoctorFormValues[K]) => {
        const next = { ...values, [field]: value };
        setValues(next);
        // После первой попытки сохранить — проверяем на лету
        setErrors(submitted ? validateDoctorForm(next) : {});
    };

    const toggleSpecialty = (id: number) => {
        update(
            'specialtyIds',
            values.specialtyIds.includes(id) ? values.specialtyIds.filter((item) => item !== id) : [...values.specialtyIds, id],
        );
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        setSubmitted(true);
        const found = validateDoctorForm(values);
        setErrors(found);

        if (Object.keys(found).length > 0) {
            document.getElementById(Object.keys(found)[0])?.focus();
            return;
        }
        onSubmit(values);
    };

    const inputProps = (field: DoctorFormField) => ({
        id: field,
        name: field,
        className: 'admin-input',
        'aria-invalid': Boolean(errorOf(field)),
        'aria-describedby': errorOf(field) ? `${field}-error` : undefined,
    });

    return (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <div className={styles.main}>
                <section className={styles.card}>
                    <h2 className={styles.cardTitle}>Основное</h2>
                    <div className={styles.grid3}>
                        <Field label="Фамилия" htmlFor="surname" required error={errorOf('surname')}>
                            <input {...inputProps('surname')} value={values.surname} maxLength={DOCTOR_LIMITS.nameLength} onChange={(e) => update('surname', e.target.value)} autoComplete="off" />
                        </Field>
                        <Field label="Имя" htmlFor="name" required error={errorOf('name')}>
                            <input {...inputProps('name')} value={values.name} maxLength={DOCTOR_LIMITS.nameLength} onChange={(e) => update('name', e.target.value)} autoComplete="off" />
                        </Field>
                        <Field label="Отчество" htmlFor="patronymic" error={errorOf('patronymic')}>
                            <input {...inputProps('patronymic')} value={values.patronymic} maxLength={DOCTOR_LIMITS.nameLength} onChange={(e) => update('patronymic', e.target.value)} autoComplete="off" />
                        </Field>
                    </div>

                    <Field label="Должность" htmlFor="position" required hint="Как на сайте, например «Врач-кардиолог» или «Медицинская сестра»" error={errorOf('position')}>
                        <input {...inputProps('position')} value={values.position} maxLength={DOCTOR_LIMITS.positionLength} onChange={(e) => update('position', e.target.value)} />
                    </Field>

                    <div className={styles.grid3}>
                        <Field label="Дата рождения" htmlFor="dateOfBirth" required error={errorOf('dateOfBirth')}>
                            <input {...inputProps('dateOfBirth')} type="date" value={values.dateOfBirth} onChange={(e) => update('dateOfBirth', e.target.value)} />
                        </Field>
                        <Field label="Практикует с" htmlFor="careerStartYear" required hint="Год — стаж посчитается сам" error={errorOf('careerStartYear')}>
                            <input
                                {...inputProps('careerStartYear')}
                                type="number"
                                inputMode="numeric"
                                min={DOCTOR_LIMITS.minCareerYear}
                                max={new Date().getFullYear()}
                                value={values.careerStartYear}
                                onChange={(e) => update('careerStartYear', e.target.value)}
                            />
                        </Field>
                        <Field label="Категория" htmlFor="qualification" error={errorOf('qualification')}>
                            <select {...inputProps('qualification')} value={values.qualification} onChange={(e) => update('qualification', e.target.value as IDoctorFormValues['qualification'])}>
                                {QUALIFICATION_OPTIONS.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </Field>
                    </div>
                </section>

                <section className={styles.card}>
                    <h2 className={styles.cardTitle}>Направления</h2>
                    <p className={styles.cardHint}>Специалист появится на страницах этих направлений и в фильтре каталога специалистов. Список направлений — в разделе <Link to="/services">«Услуги и цены»</Link>.</p>
                    {specialties.length === 0 ? (
                        <p className={styles.empty}>Направлений пока нет — создайте их в разделе «Услуги и цены».</p>
                    ) : (
                        <div className={styles.chips} role="group" aria-label="Направления">
                            {specialties.map((specialty) => {
                                const checked = values.specialtyIds.includes(specialty.id);
                                return (
                                    <button
                                        key={specialty.id}
                                        type="button"
                                        className={`${styles.chip} ${checked ? styles.chipOn : ''}`}
                                        aria-pressed={checked}
                                        onClick={() => toggleSpecialty(specialty.id)}
                                    >
                                        {checked && <Icon name="check" size={16} strokeWidth={2.6} />}
                                        {specialty.name}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                    {errorOf('specialtyIds') && <p className={styles.fieldError}>{errorOf('specialtyIds')}</p>}
                </section>

                {roomSection && (
                    <section className={styles.card}>
                        <h2 className={styles.cardTitle}>Где принимает</h2>
                        {roomSection}
                    </section>
                )}

                <section className={styles.card}>
                    <h2 className={styles.cardTitle}>О специалисте</h2>
                    <Field
                        label="Описание"
                        htmlFor="description"
                        hint={`${values.description.length} / ${DOCTOR_LIMITS.descriptionLength} — что лечит, с кем работает, чем полезен пациенту`}
                        error={errorOf('description')}
                    >
                        <textarea {...inputProps('description')} value={values.description} maxLength={DOCTOR_LIMITS.descriptionLength} onChange={(e) => update('description', e.target.value)} />
                    </Field>
                </section>
            </div>

            <aside className={styles.side}>
                <section className={styles.card}>
                    <h2 className={styles.cardTitle}>Фото</h2>
                    <PhotoPicker
                        doctor={values}
                        currentUrl={values.photoUrl}
                        file={values.photoFile}
                        removed={values.removePhoto}
                        error={errorOf('photoFile')}
                        onSelect={(file) => setValues((prev) => ({ ...prev, photoFile: file, removePhoto: false }))}
                        onRemove={() => setValues((prev) => ({ ...prev, photoFile: null, removePhoto: true }))}
                        onReset={() => setValues((prev) => ({ ...prev, photoFile: null, removePhoto: false }))}
                    />
                </section>

                {!isNew && (
                    <section className={styles.card}>
                        <label className={styles.toggle}>
                            <input type="checkbox" checked={values.isActive} onChange={(e) => update('isActive', e.target.checked)} />
                            <span className={styles.toggleTrack} aria-hidden="true" />
                            <span>
                                <strong>Показывать на сайте</strong>
                                <span className={styles.toggleHint}>
                                    {values.isActive ? 'Специалист виден в каталоге' : 'Скрыт: пациенты его не видят'}
                                </span>
                            </span>
                        </label>
                    </section>
                )}

                <div className={styles.actions}>
                    <button type="submit" className="btn btn--accent" disabled={submitting}>
                        {submitting ? 'Сохраняем…' : isNew ? 'Добавить специалиста' : 'Сохранить'}
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={submitting}>
                        Отмена
                    </button>
                    {onDelete && (
                        <div className={styles.danger}>
                            <button type="button" className="btn btn--danger btn--sm" onClick={onDelete} disabled={submitting}>
                                Удалить навсегда
                            </button>
                        </div>
                    )}
                </div>
            </aside>
        </form>
    );
};
