import React, { useState, type FormEvent } from 'react';
import { bookingApi, getBookingError } from '@/entities/booking';
import { addDays, clinicToday } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { validateContacts } from '../lib/validate-contacts';
import { EMPTY_CONTACTS } from '../model/contact-values';
import { ContactFields } from './ContactFields';
import styles from './AppointmentPage.module.css';

interface IWaitlistFormProps {
    serviceId: number;
    serviceTitle: string;
    /** Специалисты услуги — для выбора; пусто — только «любой» */
    doctors: { id: number; name: string }[];
    defaultDoctorId?: number;
    onCancel: () => void;
}

/** Лист ожидания: позвоним, если на услугу освободится время в нужные даты. */
export const WaitlistForm: React.FC<IWaitlistFormProps> = ({ serviceId, serviceTitle, doctors, defaultDoctorId, onCancel }) => {
    const today = clinicToday();
    const [doctorId, setDoctorId] = useState(defaultDoctorId ? String(defaultDoctorId) : '');
    const [dateFrom, setDateFrom] = useState(today);
    const [dateTo, setDateTo] = useState(addDays(today, 14));
    const [values, setValues] = useState(EMPTY_CONTACTS);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [message, setMessage] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [done, setDone] = useState(false);

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        const found = validateContacts(values);
        if (dateTo < dateFrom) found.dateTo = 'Конец периода раньше начала';
        setErrors(found);
        setMessage(null);
        if (Object.keys(found).length > 0) return;

        setSubmitting(true);
        try {
            await bookingApi.joinWaitlist({
                serviceId,
                doctorId: doctorId ? Number(doctorId) : null,
                dateFrom,
                dateTo,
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

    if (done) {
        return (
            <div className={styles.notice}>
                <Icon name="check" size={22} strokeWidth={2.4} />
                <div>
                    <strong>Вы в листе ожидания</strong>
                    <p className={styles.muted}>Как только на «{serviceTitle}» освободится время в выбранные даты, администратор позвонит и предложит его.</p>
                </div>
            </div>
        );
    }

    return (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <div>
                <h3 className={styles.formTitle}>Лист ожидания</h3>
                <p className={styles.muted}>Если кто-то отменит запись, администратор позвонит вам первым и предложит освободившееся время.</p>
            </div>

            {message && (
                <p className={styles.formError} role="alert">
                    <Icon name="alert" size={18} strokeWidth={2.2} />
                    {message}
                </p>
            )}

            <div className={styles.fields}>
                <label className={styles.field}>
                    <span className={styles.label}>Специалист</span>
                    <select className={styles.input} value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
                        <option value="">Любой</option>
                        {doctors.map((doctor) => (
                            <option key={doctor.id} value={doctor.id}>
                                {doctor.name}
                            </option>
                        ))}
                    </select>
                </label>
                <div className={styles.field}>
                    <span className={styles.label}>Удобные даты</span>
                    <div className={styles.range}>
                        <input className={styles.input} type="date" value={dateFrom} min={today} max={addDays(today, 60)} onChange={(e) => setDateFrom(e.target.value)} aria-label="С" />
                        <span>—</span>
                        <input
                            className={styles.input}
                            type="date"
                            value={dateTo}
                            min={dateFrom}
                            max={addDays(today, 60)}
                            onChange={(e) => setDateTo(e.target.value)}
                            aria-label="По"
                            aria-invalid={Boolean(errors.dateTo)}
                        />
                    </div>
                    {errors.dateTo && <span className={styles.error}>{errors.dateTo}</span>}
                </div>
            </div>

            <ContactFields values={values} errors={errors} onChange={setValues} />

            <div className={styles.formActions}>
                <button type="submit" className="btn btn--accent" disabled={submitting}>
                    {submitting ? 'Отправляем…' : 'Встать в лист ожидания'}
                </button>
                <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={submitting}>
                    Назад к выбору времени
                </button>
            </div>
        </form>
    );
};
