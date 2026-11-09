import React, { useState, type FormEvent } from 'react';
import { PREFERRED_TIME_LABEL } from '@/entities/booking';
import { getDoctorFullName } from '@/entities/doctor';
import { clinicToday, formatDayMonth, timePart, useAsyncData } from '@/shared/lib';
import { catalogAdminApi } from '@/admin/features/manage-catalog';
import { doctorsAdminApi } from '@/admin/features/manage-doctors';
import { Dialog } from '@/admin/shared/ui/dialog';
import { Field } from '@/admin/shared/ui/field';
import { getApiErrorMessage, getValidationErrors } from '@/admin/shared/lib';
import { bookingAdminApi } from '../api/booking-admin.api';
import { formatPhone } from '../lib/format-phone';
import type { IWaitlistEntry } from '../model/waitlist-entry';
import styles from './RequestBookingDialog.module.css';

interface IRequestBookingDialogProps {
    entry: IWaitlistEntry;
    onClose: () => void;
    onBooked: (message: string) => void;
}

const formatRange = (from: string, to: string) => (from === to ? formatDayMonth(from) : `${formatDayMonth(from)} — ${formatDayMonth(to)}`);

/** Запись по заявке на любое согласованное с пациентом время, а не только на предложенное системой. */
export const RequestBookingDialog: React.FC<IRequestBookingDialogProps> = ({ entry, onClose, onBooked }) => {
    const today = clinicToday();
    const [chosenDoctorId, setChosenDoctorId] = useState<string | null>(null);
    const [date, setDate] = useState(entry.dateFrom > today ? entry.dateFrom : today);
    const [time, setTime] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [message, setMessage] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const services = useAsyncData('admin-request-services', () => catalogAdminApi.getServices());
    const directions = useAsyncData('admin-request-directions', () => catalogAdminApi.getDirections());
    const service = services.data?.find((item) => item.id === entry.serviceId);
    const specialtyId = directions.data?.find((direction) => direction.id === service?.directionId)?.specialtyId ?? null;

    const doctors = useAsyncData(`admin-request-doctors:${specialtyId ?? 'none'}`, () =>
        specialtyId ? doctorsAdminApi.getBySpecialty(specialtyId) : Promise.resolve([]),
    );
    const doctorOptions = doctors.data ?? [];
    const doctorId = chosenDoctorId ?? (entry.doctorId != null ? String(entry.doctorId) : doctorOptions[0] ? String(doctorOptions[0].id) : '');

    const slots = useAsyncData(`admin-request-slots:${entry.serviceId}:${doctorId}:${date}`, () =>
        doctorId && date ? bookingAdminApi.getSlots({ serviceId: entry.serviceId, doctorId: Number(doctorId), from: date, to: date }) : Promise.resolve([]),
    );
    const hints = slots.data ?? [];

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        const found: Record<string, string> = {};
        if (!doctorId) found.doctorId = 'Выберите специалиста';
        if (!date) found.date = 'Выберите день';
        if (!time) found.startAt = 'Выберите или впишите время';
        setErrors(found);
        setMessage(null);
        if (Object.keys(found).length > 0) return;

        const startAt = `${date}T${time.slice(0, 5)}:00`;
        setBusy(true);
        try {
            await bookingAdminApi.bookFromWaitlist(entry.id, Number(doctorId), startAt);
            onBooked(`${entry.patientName} записан(а) на ${formatDayMonth(date)}, ${time.slice(0, 5)}.`);
        } catch (error) {
            setErrors(getValidationErrors(error));
            setMessage(getApiErrorMessage(error, 'Не удалось записать.'));
            setBusy(false);
        }
    };

    return (
        <Dialog title="Записать по заявке" onClose={onClose} wide>
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
                {message && (
                    <p className={styles.alert} role="alert">
                        {message}
                    </p>
                )}

                <div className={styles.context}>
                    <strong>{entry.patientName}</strong>
                    <a href={`tel:${entry.patientPhone}`} className={styles.phone}>
                        {formatPhone(entry.patientPhone)}
                    </a>
                    <span>{entry.serviceTitle}</span>
                    <span className={styles.muted}>
                        {formatRange(entry.dateFrom, entry.dateTo)} · {PREFERRED_TIME_LABEL[entry.preferredTime]}
                    </span>
                    {entry.comment && <span className={styles.comment}>«{entry.comment}»</span>}
                </div>

                <div className={styles.grid2}>
                    <Field label="Специалист" htmlFor="request-doctor" error={errors.doctorId}>
                        <select
                            id="request-doctor"
                            className="admin-input"
                            value={doctorId}
                            onChange={(e) => {
                                setChosenDoctorId(e.target.value);
                                setTime('');
                            }}
                        >
                            {!doctorOptions.some((doctor) => String(doctor.id) === doctorId) && (
                                <option value={doctorId}>{entry.doctorName ?? 'Загружаем…'}</option>
                            )}
                            {doctorOptions.map((doctor) => (
                                <option key={doctor.id} value={doctor.id}>
                                    {getDoctorFullName(doctor)}
                                </option>
                            ))}
                        </select>
                    </Field>
                    <Field label="День" htmlFor="request-date" required error={errors.date}>
                        <input
                            id="request-date"
                            type="date"
                            className="admin-input"
                            value={date}
                            min={today}
                            onChange={(e) => {
                                setDate(e.target.value);
                                setTime('');
                            }}
                        />
                    </Field>
                </div>

                <Field label="Время" htmlFor="request-time" required hint="Любое время смены, шаг 5 минут" error={errors.startAt}>
                    <input id="request-time" type="time" step={300} className="admin-input" value={time} onChange={(e) => setTime(e.target.value)} />
                </Field>

                {slots.error ? (
                    <p className={styles.alert} role="alert">
                        {getApiErrorMessage(slots.error, 'Не удалось загрузить свободное время.')}
                    </p>
                ) : (
                    slots.data &&
                    !slots.isLoading &&
                    hints.length === 0 && (
                        <p className={styles.muted}>
                            На этот день нет свободного времени: смены нет, всё занято или время уже прошло. Впишите время вручную, если оно в смене.
                        </p>
                    )
                )}

                {hints.length > 0 && (
                    <div className={styles.times}>
                        {hints.map((slot) => {
                            const value = timePart(slot.startAt);
                            return (
                                <button key={slot.startAt} type="button" className={`${styles.time} ${time === value ? styles.timeOn : ''}`} onClick={() => setTime(value)}>
                                    {value}
                                </button>
                            );
                        })}
                    </div>
                )}

                <div className={styles.actions}>
                    <button type="submit" className="btn btn--accent" disabled={busy}>
                        {busy ? 'Записываем…' : 'Записать'}
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
                        Отмена
                    </button>
                </div>
            </form>
        </Dialog>
    );
};
