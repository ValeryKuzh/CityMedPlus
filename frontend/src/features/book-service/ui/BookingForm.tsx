import React, { useState, type FormEvent } from 'react';
import { bookingApi, getBookingError, getLocationTitle, type IBookingConfirmation, type ISlot } from '@/entities/booking';
import { formatDayLong, minutesOfDay, timePart } from '@/shared/lib';
import { formatDuration } from '@/entities/catalog';
import { Icon } from '@/shared/ui/icon';
import { validateContacts } from '../lib/validate-contacts';
import { EMPTY_CONTACTS } from '../model/contact-values';
import { ContactFields } from './ContactFields';
import styles from './BookService.module.css';

interface IBookingFormProps {
    serviceId: number;
    serviceTitle: string;
    slot: ISlot;
    onBooked: (confirmation: IBookingConfirmation) => void;
    /** Время заняли, пока пациент заполнял форму, — нужно обновить свободное время */
    onSlotTaken: () => void;
}

/** Контакты и запись на выбранное время. */
export const BookingForm: React.FC<IBookingFormProps> = ({ serviceId, serviceTitle, slot, onBooked, onSlotTaken }) => {
    const [values, setValues] = useState(EMPTY_CONTACTS);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [message, setMessage] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        const found = validateContacts(values);
        setErrors(found);
        setMessage(null);
        if (Object.keys(found).length > 0) return;

        setSubmitting(true);
        try {
            const confirmation = await bookingApi.book({
                serviceId,
                doctorId: slot.doctorId,
                startAt: slot.startAt,
                patientName: values.patientName.trim(),
                phone: values.phone,
                comment: values.comment.trim() || null,
                website: values.website,
            });
            onBooked(confirmation);
        } catch (error) {
            const parsed = getBookingError(error);
            setErrors(parsed.fields);
            setMessage(parsed.message);
            if (parsed.status === 409) onSlotTaken();
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <div className={styles.summary}>
                <span className={styles.summaryIcon}>
                    <Icon name="calendar" size={22} />
                </span>
                <div>
                    <strong className={styles.summaryTitle}>
                        {formatDayLong(slot.startAt.slice(0, 10))}, {timePart(slot.startAt)}–{timePart(slot.endAt)}
                    </strong>
                    <span className={styles.summaryText}>
                        {serviceTitle} ({formatDuration(minutesOfDay(slot.endAt) - minutesOfDay(slot.startAt))}) · {slot.doctorName}
                    </span>
                    <span className={styles.summaryText}>
                        {getLocationTitle(slot.locationId)}, {slot.roomTitle}
                    </span>
                </div>
            </div>

            {message && (
                <p className={styles.formError} role="alert">
                    <Icon name="alert" size={18} strokeWidth={2.2} />
                    {message}
                </p>
            )}

            <ContactFields values={values} errors={errors} onChange={setValues} />

            <button type="submit" className="btn btn--accent" disabled={submitting}>
                {submitting ? 'Записываем…' : 'Записаться'}
                {!submitting && <Icon name="arrowRight" />}
            </button>
        </form>
    );
};
