import React, { useState, type FormEvent } from 'react';
import { Field } from '@/admin/shared/ui/field';
import { formStyles } from '@/admin/shared/ui/form-layout';
import { Switch } from '@/admin/shared/ui/switch';
import { validateNewsForm } from '../lib/validate-news-form';
import type { NewsFormErrors, NewsFormField } from '../model/news-form-field';
import type { INewsFormValues } from '../model/news-form-values';
import { NEWS_LIMITS } from '../model/news-limits';
import { CoverPicker } from './CoverPicker';
import { NewsBody } from './NewsBody';
import styles from './NewsForm.module.css';

const NEWLINES = /\s*\n\s*/g;

interface INewsFormProps {
    initialValues: INewsFormValues;
    isNew: boolean;
    submitting: boolean;
    /** Ошибки полей с сервера (400) */
    serverErrors: NewsFormErrors;
    onSubmit: (values: INewsFormValues) => void;
    onCancel: () => void;
    /** Есть только у сохранённой статьи */
    onDelete?: () => void;
}

export const NewsForm: React.FC<INewsFormProps> = ({ initialValues, isNew, submitting, serverErrors, onSubmit, onCancel, onDelete }) => {
    const [values, setValues] = useState(initialValues);
    const [errors, setErrors] = useState<NewsFormErrors>({});
    const [submitted, setSubmitted] = useState(false);

    const errorOf = (field: NewsFormField) => errors[field] ?? serverErrors[field];

    const update = <K extends NewsFormField>(field: K, value: INewsFormValues[K]) => {
        const next = { ...values, [field]: value };
        setValues(next);
        setErrors(submitted ? validateNewsForm(next) : {});
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        setSubmitted(true);
        const found = validateNewsForm(values);
        setErrors(found);

        if (Object.keys(found).length > 0) {
            document.getElementById(Object.keys(found)[0])?.focus();
            return;
        }
        onSubmit(values);
    };

    const inputProps = (field: NewsFormField) => ({
        id: field,
        name: field,
        className: 'admin-input',
        'aria-invalid': Boolean(errorOf(field)),
        'aria-describedby': errorOf(field) ? `${field}-error` : undefined,
    });

    return (
        <form className={formStyles.form} onSubmit={handleSubmit} noValidate>
            <div className={formStyles.main}>
                <section className={formStyles.card}>
                    <h2 className={formStyles.cardTitle}>Основное</h2>
                    <Field label="Заголовок" htmlFor="title" required error={errorOf('title')}>
                        <textarea
                            {...inputProps('title')}
                            className={`admin-input ${styles.titleInput}`}
                            rows={1}
                            value={values.title}
                            maxLength={NEWS_LIMITS.title}
                            onChange={(e) => update('title', e.target.value.replace(NEWLINES, ' '))}
                        />
                    </Field>
                    <Field
                        label="Короткое описание"
                        htmlFor="summary"
                        required
                        hint={`${values.summary.length} / ${NEWS_LIMITS.summary}. Показывается в списке новостей`}
                        error={errorOf('summary')}
                    >
                        <textarea {...inputProps('summary')} rows={3} value={values.summary} maxLength={NEWS_LIMITS.summary} onChange={(e) => update('summary', e.target.value)} />
                    </Field>
                </section>

                <section className={formStyles.card}>
                    <h2 className={formStyles.cardTitle}>Текст</h2>
                    <p className={formStyles.cardHint}>
                        Абзацы разделяйте пустой строкой. Строка, которая начинается с «## », станет подзаголовком, а строки с «- » соберутся в список.
                    </p>
                    <div className={styles.editor}>
                        <Field label="Текст новости" htmlFor="body" required hint={`${values.body.length} / ${NEWS_LIMITS.body}`} error={errorOf('body')}>
                            <textarea {...inputProps('body')} className={`admin-input ${styles.bodyInput}`} value={values.body} maxLength={NEWS_LIMITS.body} onChange={(e) => update('body', e.target.value)} />
                        </Field>
                        <div className={styles.preview} aria-label="Предпросмотр текста">
                            <p className={styles.previewLabel}>Предпросмотр</p>
                            {values.body.trim() ? <NewsBody body={values.body} /> : <p className={styles.previewEmpty}>Здесь появится текст, как он выглядит на сайте.</p>}
                        </div>
                    </div>
                </section>
            </div>

            <aside className={formStyles.side}>
                <section className={formStyles.card}>
                    <h2 className={formStyles.cardTitle}>Публикация</h2>
                    <Switch
                        checked={values.isPublished}
                        onChange={(checked) => update('isPublished', checked)}
                        title="Опубликовать"
                        hint={values.isPublished ? 'Видна на сайте' : 'Черновик: на сайте не видна'}
                    />
                    <Field
                        label="Дата и время выхода"
                        htmlFor="publishedAt"
                        hint="По времени клиники. Пусто: выйдет сразу. Будущая дата отложит выход."
                        error={errorOf('publishedAt')}
                    >
                        <input {...inputProps('publishedAt')} type="datetime-local" value={values.publishedAt} onChange={(e) => update('publishedAt', e.target.value)} />
                    </Field>
                </section>

                <section className={formStyles.card}>
                    <h2 className={formStyles.cardTitle}>Обложка</h2>
                    <CoverPicker
                        currentUrl={values.coverUrl}
                        file={values.coverFile}
                        removed={values.removeCover}
                        error={errorOf('coverFile')}
                        onSelect={(file) => setValues((prev) => ({ ...prev, coverFile: file, removeCover: false }))}
                        onRemove={() => setValues((prev) => ({ ...prev, coverFile: null, removeCover: true }))}
                        onReset={() => setValues((prev) => ({ ...prev, coverFile: null, removeCover: false }))}
                    />
                </section>

                <div className={formStyles.actions}>
                    <button type="submit" className="btn btn--accent" disabled={submitting}>
                        {submitting ? 'Сохраняем…' : isNew ? 'Создать новость' : 'Сохранить'}
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={submitting}>
                        Отмена
                    </button>
                    {onDelete && (
                        <div className={formStyles.danger}>
                            <button type="button" className="btn btn--danger btn--sm" onClick={onDelete} disabled={submitting}>
                                Удалить новость
                            </button>
                        </div>
                    )}
                </div>
            </aside>
        </form>
    );
};
