import React, { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { getDoctorFullName, type IDoctorSummary } from '@/entities/doctor';
import { Icon } from '@/shared/ui/icon';
import { Field } from '@/admin/shared/ui/field';
import { formStyles as styles } from '@/admin/shared/ui/form-layout';
import { DIRECTION_LIMITS, validateDirectionForm } from '../model/direction-form';
import type { DirectionFormErrors, IDirectionFormValues } from '../model/direction-form-values';

type DirectionFormField = keyof IDirectionFormValues;

interface IDirectionFormProps {
    initialValues: IDirectionFormValues;
    /** Врачи, у которых выбрано это направление; null — направление ещё не сохранено */
    doctors: IDoctorSummary[] | null;
    isNew: boolean;
    submitting: boolean;
    /** Ошибки полей с сервера (400) */
    serverErrors: DirectionFormErrors;
    onSubmit: (values: IDirectionFormValues) => void;
    onCancel: () => void;
    /** Есть только у сохранённого направления */
    onDelete?: () => void;
}

export const DirectionForm: React.FC<IDirectionFormProps> = ({
    initialValues,
    doctors,
    isNew,
    submitting,
    serverErrors,
    onSubmit,
    onCancel,
    onDelete,
}) => {
    const [values, setValues] = useState(initialValues);
    const [errors, setErrors] = useState<DirectionFormErrors>({});
    const [submitted, setSubmitted] = useState(false);

    const errorOf = (field: DirectionFormField) => errors[field] ?? serverErrors[field];

    const update = <K extends DirectionFormField>(field: K, value: IDirectionFormValues[K]) => {
        const next = { ...values, [field]: value };
        setValues(next);
        setErrors(submitted ? validateDirectionForm(next) : {});
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        setSubmitted(true);
        const found = validateDirectionForm(values);
        setErrors(found);

        if (Object.keys(found).length > 0) {
            document.getElementById(Object.keys(found)[0])?.focus();
            return;
        }
        onSubmit(values);
    };

    const inputProps = (field: DirectionFormField) => ({
        id: field,
        name: field,
        className: 'admin-input',
        'aria-invalid': Boolean(errorOf(field)),
        'aria-describedby': errorOf(field) ? `${field}-error` : undefined,
    });

    const slug = values.slug.trim().toLowerCase();

    return (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <div className={styles.main}>
                <section className={styles.card}>
                    <h2 className={styles.cardTitle}>Направление</h2>
                    <Field label="Название" htmlFor="title" required hint="Как в каталоге услуг, например «Кардиология»" error={errorOf('title')}>
                        <input {...inputProps('title')} value={values.title} maxLength={DIRECTION_LIMITS.title} onChange={(e) => update('title', e.target.value)} autoComplete="off" />
                    </Field>

                    <Field
                        label="Описание"
                        htmlFor="description"
                        hint={`${values.description.length} / ${DIRECTION_LIMITS.description} — пара предложений под заголовком страницы направления`}
                        error={errorOf('description')}
                    >
                        <textarea {...inputProps('description')} value={values.description} maxLength={DIRECTION_LIMITS.description} onChange={(e) => update('description', e.target.value)} />
                    </Field>
                </section>

                <section className={styles.card}>
                    <h2 className={styles.cardTitle}>Специалисты направления</h2>
                    {doctors === null ? (
                        <p className={styles.cardHint}>
                            После сохранения направление появится в карточках специалистов — отметьте его у нужных врачей и медсестёр в разделе «Специалисты».
                            На сайте они покажутся на странице направления.
                        </p>
                    ) : doctors.length === 0 ? (
                        <p className={styles.cardHint}>
                            Ни у одного специалиста пока не выбрано это направление. Отметьте его в карточке специалиста в разделе <Link to="/doctors">«Специалисты»</Link>.
                        </p>
                    ) : (
                        <>
                            <p className={styles.cardHint}>Показываются на странице направления. Изменить список — в карточке специалиста.</p>
                            <ul className={styles.linkList}>
                                {doctors.map((doctor) => (
                                    <li key={doctor.id}>
                                        <Link to={`/doctors/${doctor.id}`} className={styles.linkItem}>
                                            <span>
                                                <strong>{getDoctorFullName(doctor)}</strong>
                                                <span className={styles.linkHint}>
                                                    {doctor.position}
                                                    {doctor.isActive ? '' : ' · скрыт с сайта'}
                                                </span>
                                            </span>
                                            <Icon name="arrowRight" size={16} strokeWidth={2.2} />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </section>

                <section className={styles.card}>
                    <h2 className={styles.cardTitle}>Адрес страницы</h2>
                    <Field
                        label="Адрес"
                        htmlFor="slug"
                        hint={slug ? `Страница: /directions/${slug}` : 'Оставьте пустым — составим из названия латиницей'}
                        error={errorOf('slug')}
                    >
                        <input
                            {...inputProps('slug')}
                            value={values.slug}
                            maxLength={DIRECTION_LIMITS.slug}
                            onChange={(e) => update('slug', e.target.value)}
                            placeholder="kardiologiya"
                            autoComplete="off"
                            spellCheck={false}
                        />
                    </Field>
                    {!isNew && <p className={styles.cardHint}>Смена адреса сломает старые ссылки на страницу — меняйте только при необходимости.</p>}
                </section>
            </div>

            <aside className={styles.side}>
                <section className={styles.card}>
                    <label className={styles.toggle}>
                        <input type="checkbox" checked={values.isActive} onChange={(e) => update('isActive', e.target.checked)} />
                        <span className={styles.toggleTrack} aria-hidden="true" />
                        <span>
                            <strong>Показывать на сайте</strong>
                            <span className={styles.toggleHint}>
                                {values.isActive ? 'Направление и его услуги видны пациентам' : 'Скрыто вместе со всеми услугами'}
                            </span>
                        </span>
                    </label>

                    <p className={styles.note}>На сайте направления идут по алфавиту.</p>
                </section>

                <div className={styles.actions}>
                    <button type="submit" className="btn btn--accent" disabled={submitting}>
                        {submitting ? 'Сохраняем…' : isNew ? 'Создать направление' : 'Сохранить'}
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={submitting}>
                        Отмена
                    </button>
                    {onDelete && (
                        <div className={styles.danger}>
                            <button type="button" className="btn btn--danger btn--sm" onClick={onDelete} disabled={submitting}>
                                Удалить направление
                            </button>
                        </div>
                    )}
                </div>
            </aside>
        </form>
    );
};
