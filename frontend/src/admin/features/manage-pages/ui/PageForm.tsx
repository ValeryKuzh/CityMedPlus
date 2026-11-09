import React, { useRef, useState, type FormEvent } from 'react';
import { Icon } from '@/shared/ui/icon';
import { NewsBody } from '@/admin/features/manage-news';
import { Field } from '@/admin/shared/ui/field';
import { formStyles } from '@/admin/shared/ui/form-layout';
import { insurerFieldId, validatePage } from '../lib/validate-page';
import type { PageErrors } from '../model/page-errors';
import type { IPageFormValues } from '../model/page-form-values';
import { PAGE_LIMITS } from '../model/page-limits';
import styles from './PageForm.module.css';

interface IPageFormProps {
    /** Префикс id полей: в двух формах на экране id не должны совпадать */
    idPrefix: string;
    initialValues: IPageFormValues;
    /** Страница «ДМС»: список страховых и подсказка */
    withInsurers?: boolean;
    submitting: boolean;
    onSubmit: (values: IPageFormValues) => void;
    onCancel: () => void;
}

/** Форма информационной страницы: заголовок, вводный абзац, текст с предпросмотром, для ДМС ещё и страховые компании. */
export const PageForm: React.FC<IPageFormProps> = ({ idPrefix, initialValues, withInsurers = false, submitting, onSubmit, onCancel }) => {
    const [values, setValues] = useState(initialValues);
    const [errors, setErrors] = useState<PageErrors>({});
    const [submitted, setSubmitted] = useState(false);
    const formRef = useRef<HTMLFormElement>(null);

    const id = (field: string) => `${idPrefix}-${field}`;

    const change = (patch: Partial<IPageFormValues>) => {
        const next = { ...values, ...patch };
        setValues(next);
        if (submitted) setErrors(validatePage(next, withInsurers));
    };

    const updateInsurer = (index: number, patch: Partial<IPageFormValues['insurers'][number]>) =>
        change({ insurers: values.insurers.map((item, i) => (i === index ? { ...item, ...patch } : item)) });

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        setSubmitted(true);
        const found = validatePage(values, withInsurers);
        setErrors(found);

        if (Object.keys(found).length > 0) {
            requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
            return;
        }
        onSubmit(values);
    };

    const props = (field: string) => ({
        id: id(field),
        name: id(field),
        className: 'admin-input',
        'aria-invalid': Boolean(errors[field]),
        'aria-describedby': errors[field] ? `${id(field)}-error` : undefined,
    });

    const errorCount = Object.keys(errors).length;
    const previewInsurers = values.insurers.filter((insurer) => insurer.name.trim());

    return (
        <form ref={formRef} className={formStyles.form} onSubmit={handleSubmit} noValidate>
            <div className={formStyles.main}>
                <section className={formStyles.card}>
                    <h2 className={formStyles.cardTitle}>Заголовок</h2>
                    <Field label="Заголовок страницы" htmlFor={id('title')} required error={errors.title}>
                        <input {...props('title')} value={values.title} maxLength={PAGE_LIMITS.title} onChange={(e) => change({ title: e.target.value })} />
                    </Field>
                    <Field label="Вводный абзац" htmlFor={id('intro')} required hint={`${values.intro.length} / ${PAGE_LIMITS.intro}. Показывается под заголовком`} error={errors.intro}>
                        <textarea {...props('intro')} rows={3} value={values.intro} maxLength={PAGE_LIMITS.intro} onChange={(e) => change({ intro: e.target.value })} />
                    </Field>
                </section>

                <section className={formStyles.card}>
                    <h2 className={formStyles.cardTitle}>Текст</h2>
                    <p className={formStyles.cardHint}>
                        Абзацы разделяйте пустой строкой. Строка, которая начинается с «## », станет подзаголовком, а строки с «- » соберутся в список. HTML не поддерживается.
                    </p>
                    <div className={styles.editor}>
                        <Field label="Текст страницы" htmlFor={id('body')} required hint={`${values.body.length} / ${PAGE_LIMITS.body}`} error={errors.body}>
                            <textarea {...props('body')} className={`admin-input ${styles.bodyInput}`} value={values.body} maxLength={PAGE_LIMITS.body} onChange={(e) => change({ body: e.target.value })} />
                        </Field>
                        <div className={styles.preview} aria-label="Предпросмотр страницы" data-testid={`${idPrefix}-preview`}>
                            <p className={styles.previewLabel}>Предпросмотр</p>
                            <h3 className={styles.previewTitle}>{values.title.trim() || 'Заголовок'}</h3>
                            {values.intro.trim() && <p className={styles.previewIntro}>{values.intro}</p>}
                            {values.body.trim() ? <NewsBody body={values.body} /> : <p className={styles.previewEmpty}>Здесь появится текст, как он выглядит на сайте.</p>}
                            {withInsurers && previewInsurers.length > 0 && (
                                <ul className={styles.previewInsurers}>
                                    {previewInsurers.map((insurer, index) => (
                                        <li key={index}>
                                            <strong>{insurer.name}</strong>
                                            {insurer.note.trim() && ` — ${insurer.note}`}
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {withInsurers && values.contactNote.trim() && <p className={styles.previewNote}>{values.contactNote}</p>}
                        </div>
                    </div>
                </section>

                {withInsurers && (
                    <section className={formStyles.card} aria-labelledby={id('insurers-title')}>
                        <h2 id={id('insurers-title')} className={formStyles.cardTitle}>
                            Страховые компании
                        </h2>
                        <p className={formStyles.cardHint}>Список появится на странице, когда в нём есть хотя бы одна компания. Пока он пуст, пациентам предлагается уточнить условия по телефону.</p>
                        {values.insurers.length === 0 && <p className={formStyles.note}>Компаний пока нет.</p>}
                        {values.insurers.map((insurer, index) => {
                            const nameId = insurerFieldId(index, 'name');
                            const noteId = insurerFieldId(index, 'note');
                            return (
                                <div key={index} className={styles.insurer}>
                                    <Field label="Название" htmlFor={id(nameId)} required error={errors[nameId]}>
                                        <input {...props(nameId)} value={insurer.name} maxLength={PAGE_LIMITS.insurerName} onChange={(e) => updateInsurer(index, { name: e.target.value })} />
                                    </Field>
                                    <Field label="Пояснение" htmlFor={id(noteId)} error={errors[noteId]}>
                                        <input {...props(noteId)} value={insurer.note} maxLength={PAGE_LIMITS.insurerNote} onChange={(e) => updateInsurer(index, { note: e.target.value })} />
                                    </Field>
                                    <button type="button" className={styles.iconButton} onClick={() => change({ insurers: values.insurers.filter((_, i) => i !== index) })} aria-label={`Удалить компанию ${index + 1}`}>
                                        <Icon name="trash" size={18} strokeWidth={2} />
                                    </button>
                                </div>
                            );
                        })}
                        {errors.insurers && (
                            <p className={styles.listError} role="alert">
                                {errors.insurers}
                            </p>
                        )}
                        <div>
                            <button
                                type="button"
                                className="btn btn--ghost btn--sm"
                                disabled={values.insurers.length >= PAGE_LIMITS.insurers}
                                onClick={() => change({ insurers: [...values.insurers, { name: '', note: '' }] })}
                            >
                                <Icon name="plus" size={16} strokeWidth={2.4} />
                                Добавить компанию
                            </button>
                        </div>
                        <Field
                            label="Подсказка про звонок"
                            htmlFor={id('contactNote')}
                            hint={`${values.contactNote.length} / ${PAGE_LIMITS.contactNote}. Как уточнить, работаем ли мы со страховой`}
                            error={errors.contactNote}
                        >
                            <textarea {...props('contactNote')} rows={3} value={values.contactNote} maxLength={PAGE_LIMITS.contactNote} onChange={(e) => change({ contactNote: e.target.value })} />
                        </Field>
                    </section>
                )}
            </div>

            <aside className={formStyles.side}>
                <div className={formStyles.actions}>
                    <button type="submit" className="btn btn--accent" disabled={submitting}>
                        {submitting ? 'Сохраняем…' : 'Сохранить'}
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={submitting}>
                        Отмена
                    </button>
                    {submitted && errorCount > 0 && (
                        <p className={styles.sideError} role="alert">
                            Проверьте отмеченные поля: {errorCount}
                        </p>
                    )}
                </div>
            </aside>
        </form>
    );
};
