import React, { useMemo, useState, type FormEvent } from 'react';
import { bookingApi, getBookingError, PREFERRED_TIME_LABEL, type DayLoad, type PreferredTime } from '@/entities/booking';
import { addDays, clinicToday, useAsyncData } from '@/shared/lib';
import { DateRangeCalendar } from '@/shared/ui/date-range-calendar';
import { Icon } from '@/shared/ui/icon';
import { validateContacts } from '../lib/validate-contacts';
import { EMPTY_CONTACTS } from '../model/contact-values';
import { ContactFields } from './ContactFields';
import { RequestSent } from './RequestSent';
import styles from './BookService.module.css';

interface IAppointmentRequestFormProps {
    serviceId: number;
    /** Специалист заранее; undefined — подойдёт любой */
    doctorId?: number;
    onCancel: () => void;
}

const AVAILABILITY_DAYS = 30;
const PREFERRED_TIMES = Object.keys(PREFERRED_TIME_LABEL) as PreferredTime[];

/** Заявка на запись: удобные даты и часть дня, телефон. Администратор перезвонит и согласует время. */
export const AppointmentRequestForm: React.FC<IAppointmentRequestFormProps> = ({ serviceId, doctorId, onCancel }) => {
    const today = clinicToday();
    const [dateFrom, setDateFrom] = useState(today);
    const [dateTo, setDateTo] = useState(addDays(today, 14));
    const [preferredTime, setPreferredTime] = useState<PreferredTime>('Any');
    const [values, setValues] = useState(EMPTY_CONTACTS);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [message, setMessage] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [done, setDone] = useState(false);

    const { data: availability } = useAsyncData(`request-availability:${doctorId ?? 'any'}:${today}`, () =>
        doctorId === undefined ? Promise.resolve([]) : bookingApi.getAvailability(doctorId, today, addDays(today, AVAILABILITY_DAYS - 1)),
    );
    const dayMarks = useMemo(() => new Map<string, DayLoad>((availability ?? []).map((day) => [day.date, day.load])), [availability]);

    const handleSubmit =async (event: FormEvent) => {
        event.preventDefault();
        const found = validateContacts(values);
        if (dateTo < dateFrom) found.dateTo = 'Конец периода раньше начала';
        setErrors(found);
        setMessage(null);
        if (Object.keys(found).length > 0) return;

        setSubmitting(true);
        try {
            await bookingApi.submitRequest({
                serviceId,
                doctorId: doctorId ?? null,
                dateFrom,
                dateTo,
                preferredTime,
                patientName: values.patientName.trim(),
                phone: values.phone,
                comment: values.comment.trim() || null,
                website: values.website,
            });
            setDone(true);
        } catch (error) {
            const parsed = getBookingError(error);
            setErrors(parsed.fields);
            setMessage(parsed.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (done) return <RequestSent />;

    return (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <div>
                <h3 className={styles.formTitle}>Заявка на запись</h3>
                <p className={styles.muted}>Укажите, когда вам удобно, — администратор перезвонит и согласует время приёма.</p>
            </div>

            {message && (
                <p className={styles.formError} role="alert">
                    <Icon name="alert" size={18} strokeWidth={2.2} />
                    {message}
                </p>
            )}

            <div className={styles.field}>
                <span className={styles.label}>Удобные даты</span>
                <DateRangeCalendar
                    from={dateFrom}
                    to={dateTo}
                    min={today}
                    max={addDays(today, 60)}
                    dayMarks={dayMarks}
                    onChange={(from, to) => {
                        setDateFrom(from);
                        setDateTo(to);
                    }}
                />
                {errors.dateTo && <span className={styles.error}>{errors.dateTo}</span>}
            </div>

            <div className={styles.field}>
                <span className={styles.label}>Удобное время</span>
                <div className={styles.chips} role="group" aria-label="Часть дня">
                    {PREFERRED_TIMES.map((item) => (
                        <button
                            key={item}
                            type="button"
                            className={`${styles.chip} ${preferredTime === item ? styles.chipOn : ''}`}
                            aria-pressed={preferredTime === item}
                            onClick={() => setPreferredTime(item)}
                        >
                            {PREFERRED_TIME_LABEL[item]}
                        </button>
                    ))}
                </div>
            </div>

            <ContactFields values={values} errors={errors} onChange={setValues} />

            <div className={styles.formActions}>
                <button type="submit" className="btn btn--accent" disabled={submitting}>
                    {submitting ? 'Отправляем…' : 'Отправить заявку'}
                </button>
                <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={submitting}>
                    Назад
                </button>
            </div>
        </form>
    );
};
