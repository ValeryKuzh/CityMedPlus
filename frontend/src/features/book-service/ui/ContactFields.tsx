import React from 'react';
import type { IContactValues } from '../model/contact-values';
import styles from './BookService.module.css';

interface IContactFieldsProps {
    values: IContactValues;
    errors: Record<string, string>;
    onChange: (values: IContactValues) => void;
}

/** Имя, телефон, комментарий и согласие — общие для формы заявки. */
export const ContactFields: React.FC<IContactFieldsProps> = ({ values, errors, onChange }) => {
    const set = <K extends keyof IContactValues>(key: K, value: IContactValues[K]) => onChange({ ...values, [key]: value });

    return (
        <>
            <div className={styles.fields}>
                <label className={styles.field}>
                    <span className={styles.label}>Фамилия Имя (Отчество, если есть)</span>
                    <input
                        className={styles.input}
                        value={values.patientName}
                        onChange={(e) => set('patientName', e.target.value)}
                        maxLength={100}
                        autoComplete="name"
                        aria-invalid={Boolean(errors.patientName)}
                        placeholder="Иванов Иван Иванович"
                    />
                    {errors.patientName && <span className={styles.error}>{errors.patientName}</span>}
                </label>
                <label className={styles.field}>
                    <span className={styles.label}>Телефон</span>
                    <input
                        className={styles.input}
                        type="tel"
                        inputMode="tel"
                        value={values.phone}
                        onChange={(e) => set('phone', e.target.value)}
                        maxLength={30}
                        autoComplete="tel"
                        aria-invalid={Boolean(errors.phone)}
                        placeholder="+375 (29) 123-45-67"
                    />
                    {errors.phone ? (
                        <span className={styles.error}>{errors.phone}</span>
                    ) : (
                        <span className={styles.hint}>Администратор позвонит на этот номер, чтобы подтвердить запись</span>
                    )}
                </label>
            </div>

            <label className={styles.field}>
                <span className={styles.label}>
                    Комментарий <span className={styles.muted}>— необязательно</span>
                </span>
                <textarea
                    className={`${styles.input} ${styles.textarea}`}
                    value={values.comment}
                    onChange={(e) => set('comment', e.target.value)}
                    maxLength={500}
                    placeholder="Например: первичный приём, нужна справка"
                />
            </label>

            {/* Ловушка для ботов: людям не видна, роботы заполняют все поля подряд */}
            <input
                className={styles.trap}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                name="website"
                value={values.website}
                onChange={(e) => set('website', e.target.value)}
            />

            <label className={styles.consent}>
                <input type="checkbox" checked={values.consent} onChange={(e) => set('consent', e.target.checked)} />
                <span>Согласен на обработку персональных данных для записи на приём</span>
            </label>
            {errors.consent && <span className={styles.error}>{errors.consent}</span>}
        </>
    );
};
