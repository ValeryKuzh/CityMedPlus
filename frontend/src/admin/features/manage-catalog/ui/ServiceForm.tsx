import React, { useState, type FormEvent } from 'react';
import { formatDuration, ServicePriceRow, type IDirection } from '@/entities/catalog';
import { Field } from '@/admin/shared/ui/field';
import { formStyles as styles } from '@/admin/shared/ui/form-layout';
import { DURATION_PRESETS, parsePrice, SERVICE_LIMITS, validateServiceForm } from '../model/service-form';
import type { IServiceFormValues, ServiceFormErrors } from '../model/service-form-values';

type ServiceFormField = keyof IServiceFormValues;

interface IServiceFormProps {
    initialValues: IServiceFormValues;
    directions: IDirection[];
    isNew: boolean;
    submitting: boolean;
    /** Ошибки полей с сервера (400) */
    serverErrors: ServiceFormErrors;
    onSubmit: (values: IServiceFormValues) => void;
    onCancel: () => void;
    /** Есть только у сохранённой услуги */
    onDelete?: () => void;
}

export const ServiceForm: React.FC<IServiceFormProps> = ({
    initialValues,
    directions,
    isNew,
    submitting,
    serverErrors,
    onSubmit,
    onCancel,
    onDelete,
}) => {
    const [values, setValues] = useState(initialValues);
    const [errors, setErrors] = useState<ServiceFormErrors>({});
    const [submitted, setSubmitted] = useState(false);

    const errorOf = (field: ServiceFormField) => errors[field] ?? serverErrors[field];

    const update = <K extends ServiceFormField>(field: K, value: IServiceFormValues[K]) => {
        const next = { ...values, [field]: value };
        setValues(next);
        setErrors(submitted ? validateServiceForm(next) : {});
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        setSubmitted(true);
        const found = validateServiceForm(values);
        setErrors(found);

        if (Object.keys(found).length > 0) {
            document.getElementById(Object.keys(found)[0])?.focus();
            return;
        }
        onSubmit(values);
    };

    const inputProps = (field: ServiceFormField) => ({
        id: field,
        name: field,
        className: 'admin-input',
        'aria-invalid': Boolean(errorOf(field)),
        'aria-describedby': errorOf(field) ? `${field}-error` : undefined,
    });

    const direction = directions.find((item) => String(item.id) === values.directionId);
    const price = parsePrice(values.price);
    const duration = Number(values.durationMinutes);
    const canPreview = values.title.trim() !== '' && !Number.isNaN(price);

    return (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <div className={styles.main}>
                <section className={styles.card}>
                    <h2 className={styles.cardTitle}>Услуга</h2>
                    <Field label="Направление" htmlFor="directionId" required error={errorOf('directionId')}>
                        <select {...inputProps('directionId')} value={values.directionId} onChange={(e) => update('directionId', e.target.value)}>
                            <option value="" disabled>
                                Выберите направление
                            </option>
                            {directions.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.title}
                                    {item.isActive ? '' : ' (скрыто)'}
                                </option>
                            ))}
                        </select>
                    </Field>

                    <Field label="Название" htmlFor="title" required hint="Как в прайс-листе, например «Консультация кардиолога»" error={errorOf('title')}>
                        <input {...inputProps('title')} value={values.title} maxLength={SERVICE_LIMITS.title} onChange={(e) => update('title', e.target.value)} autoComplete="off" />
                    </Field>

                    <div className={styles.grid2}>
                        <Field label="Цена" htmlFor="price" required error={errorOf('price')}>
                            <div className={styles.withUnit}>
                                <input
                                    {...inputProps('price')}
                                    inputMode="decimal"
                                    value={values.price}
                                    onChange={(e) => update('price', e.target.value)}
                                    placeholder="45 или 12,50"
                                    autoComplete="off"
                                />
                                <span className={styles.unit}>руб.</span>
                            </div>
                        </Field>
                        <div className={`${styles.checkbox} ${styles.checkboxCenter}`}>
                            <input id="isPriceFrom" type="checkbox" checked={values.isPriceFrom} onChange={(e) => update('isPriceFrom', e.target.checked)} />
                            <label htmlFor="isPriceFrom">
                                Цена «от»
                                <span className={styles.checkboxHint}>Итог зависит от объёма — на сайте «от {values.price || '…'} руб.»</span>
                            </label>
                        </div>
                    </div>
                </section>

                <section className={styles.card}>
                    <h2 className={styles.cardTitle}>Подготовка пациента</h2>
                    <p className={styles.cardHint}>Коротко, что сделать перед приёмом. Показывается под названием услуги на сайте.</p>
                    <Field
                        label="Памятка"
                        htmlFor="preparation"
                        hint={`${values.preparation.length} / ${SERVICE_LIMITS.preparation} — например «Натощак, последний приём пищи за 8–12 часов»`}
                        error={errorOf('preparation')}
                    >
                        <textarea
                            {...inputProps('preparation')}
                            value={values.preparation}
                            maxLength={SERVICE_LIMITS.preparation}
                            onChange={(e) => update('preparation', e.target.value)}
                            placeholder="Пусто — подготовка не нужна"
                        />
                    </Field>
                </section>

                <section className={styles.card}>
                    <h2 className={styles.cardTitle}>Как увидит пациент</h2>
                    {canPreview ? (
                        <ul className={styles.preview}>
                            <ServicePriceRow
                                service={{
                                    id: 0,
                                    directionId: direction?.id ?? 0,
                                    directionTitle: direction?.title ?? '',
                                    directionSlug: direction?.slug ?? '',
                                    title: values.title.trim(),
                                    price: Math.round(price * 100) / 100,
                                    isPriceFrom: values.isPriceFrom,
                                    preparation: values.preparation.trim() || null,
                                    sortOrder: 0,
                                    isActive: values.isActive,
                                }}
                            />
                        </ul>
                    ) : (
                        <p className={`${styles.preview} ${styles.previewEmpty}`}>Заполните название и цену — здесь появится строка прайса.</p>
                    )}
                </section>
            </div>

            <aside className={styles.side}>
                <section className={styles.card}>
                    <h2 className={styles.cardTitle}>Длительность и запись</h2>
                    <p className={styles.cardHint}>Сколько времени занимает процедура — по ней строится расписание. Пациенты длительность не видят.</p>
                    <label className={styles.toggle}>
                        <input type="checkbox" checked={values.isOnlineBookable} onChange={(e) => update('isOnlineBookable', e.target.checked)} />
                        <span className={styles.toggleTrack} aria-hidden="true" />
                        <span>
                            <strong>Онлайн-запись</strong>
                            <span className={styles.toggleHint}>
                                {values.isOnlineBookable ? 'Пациенты записываются на сайте сами' : 'Только по телефону (например, живая очередь)'}
                            </span>
                        </span>
                    </label>
                    <Field
                        label="Минут"
                        htmlFor="durationMinutes"
                        hint={Number.isInteger(duration) && duration >= 60 ? formatDuration(duration) : values.durationMinutes ? undefined : 'Пусто — не указана'}
                        error={errorOf('durationMinutes')}
                    >
                        <div className={styles.withUnit}>
                            <input
                                {...inputProps('durationMinutes')}
                                type="number"
                                inputMode="numeric"
                                min={SERVICE_LIMITS.minDuration}
                                max={SERVICE_LIMITS.maxDuration}
                                step={5}
                                value={values.durationMinutes}
                                onChange={(e) => update('durationMinutes', e.target.value)}
                            />
                            <span className={styles.unit}>мин</span>
                        </div>
                    </Field>
                    <div className={styles.presets} role="group" aria-label="Быстрый выбор длительности">
                        {DURATION_PRESETS.map((minutes) => {
                            const active = values.durationMinutes === String(minutes);
                            return (
                                <button
                                    key={minutes}
                                    type="button"
                                    className={`${styles.preset} ${active ? styles.presetActive : ''}`}
                                    aria-pressed={active}
                                    onClick={() => update('durationMinutes', String(minutes))}
                                >
                                    {formatDuration(minutes)}
                                </button>
                            );
                        })}
                    </div>
                </section>

                <section className={styles.card}>
                    <label className={styles.toggle}>
                        <input type="checkbox" checked={values.isActive} onChange={(e) => update('isActive', e.target.checked)} />
                        <span className={styles.toggleTrack} aria-hidden="true" />
                        <span>
                            <strong>Показывать на сайте</strong>
                            <span className={styles.toggleHint}>
                                {values.isActive ? 'Услуга есть в каталоге и прайсе' : 'Скрыта: пациенты её не видят'}
                            </span>
                        </span>
                    </label>
                    {direction && !direction.isActive && values.isActive && (
                        <p className={styles.note}>
                            Направление «{direction.title}» скрыто — услуга появится на сайте, когда его включат.
                        </p>
                    )}

                    <Field label="Порядок" htmlFor="sortOrder" hint="Чем меньше число, тем выше в списке направления" error={errorOf('sortOrder')}>
                        <input
                            {...inputProps('sortOrder')}
                            type="number"
                            inputMode="numeric"
                            min={0}
                            max={SERVICE_LIMITS.maxSortOrder}
                            step={10}
                            value={values.sortOrder}
                            onChange={(e) => update('sortOrder', e.target.value)}
                        />
                    </Field>
                </section>

                <div className={styles.actions}>
                    <button type="submit" className="btn btn--accent" disabled={submitting}>
                        {submitting ? 'Сохраняем…' : isNew ? 'Добавить услугу' : 'Сохранить'}
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={submitting}>
                        Отмена
                    </button>
                    {onDelete && (
                        <div className={styles.danger}>
                            <button type="button" className="btn btn--danger btn--sm" onClick={onDelete} disabled={submitting}>
                                Удалить услугу
                            </button>
                        </div>
                    )}
                </div>
            </aside>
        </form>
    );
};
