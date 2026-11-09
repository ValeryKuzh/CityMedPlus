import React, { useState, type FormEvent } from 'react';
import { normalizePhone } from '@/entities/booking';
import { getDoctorFullName } from '@/entities/doctor';
import { addDays, clinicToday, datePart, timePart, useAsyncData } from '@/shared/lib';
import { catalogAdminApi } from '@/admin/features/manage-catalog';
import { doctorsAdminApi } from '@/admin/features/manage-doctors';
import { Dialog } from '@/admin/shared/ui/dialog';
import { Field } from '@/admin/shared/ui/field';
import { getApiErrorMessage, getValidationErrors } from '@/admin/shared/lib';
import { bookingAdminApi } from '../api/booking-admin.api';
import type { IAppointment } from '../model/appointment';
import styles from './BookingDialogs.module.css';

interface IAppointmentEditDialogProps {
    appointment: IAppointment;
    onClose: () => void;
    onSaved: (message: string) => void;
}

/** Правка записи: другой день и время, другой специалист той же специальности, данные пациента. */
export const AppointmentEditDialog: React.FC<IAppointmentEditDialogProps> = ({ appointment, onClose, onSaved }) => {
    const [doctorId, setDoctorId] = useState(String(appointment.doctorId));
    // Прошедшую запись можно только перенести вперёд: день и время выбираются заново
    const isPast = datePart(appointment.startAt) < clinicToday();
    const [time, setTime] = useState(isPast ? '' : timePart(appointment.startAt));
    const [chosenDate, setChosenDate] = useState<string | null>(null);
    const [patientName, setPatientName] = useState(appointment.patientName);
    const [phone, setPhone] = useState(appointment.patientPhone);
    const [comment, setComment] = useState(appointment.comment ?? '');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [message, setMessage] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const services = useAsyncData('admin-edit-services', () => catalogAdminApi.getServices());
    const directions = useAsyncData('admin-edit-directions', () => catalogAdminApi.getDirections());
    const service = services.data?.find((item) => item.id === appointment.serviceId);
    const specialtyId = directions.data?.find((direction) => direction.id === service?.directionId)?.specialtyId ?? null;

    const doctors = useAsyncData(`admin-edit-doctors:${specialtyId ?? 'none'}`, () =>
        specialtyId ? doctorsAdminApi.getBySpecialty(specialtyId) : Promise.resolve([]),
    );
    // Пока менеджер не выбрал день сам, для прошедшей записи берём ближайший день со свободным временем
    const nextFree = useAsyncData(`admin-edit-next:${appointment.serviceId}:${doctorId}:${chosenDate === null}`, () =>
        isPast && chosenDate === null && doctorId
            ? bookingAdminApi.getSlots({ serviceId: appointment.serviceId, doctorId: Number(doctorId), from: clinicToday(), to: addDays(clinicToday(), 14) })
            : Promise.resolve([]),
    );
    const nextFreeDay = nextFree.data?.[0] ? datePart(nextFree.data[0].startAt) : clinicToday();
    const date = chosenDate ?? (isPast ? nextFreeDay : datePart(appointment.startAt));

    const slots = useAsyncData(`admin-edit-slots:${appointment.serviceId}:${doctorId}:${date}`, () =>
        doctorId
            ? bookingAdminApi.getSlots({ serviceId: appointment.serviceId, doctorId: Number(doctorId), from: date, to: date })
            : Promise.resolve([]),
    );

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        const found: Record<string, string> = {};
        if (!time) found.startAt = 'Выберите или впишите время';
        if (!patientName.trim()) found.patientName = 'Укажите имя пациента';
        if (!normalizePhone(phone)) found.phone = 'Белорусский номер, например +375 29 123-45-67';
        setErrors(found);
        setMessage(null);
        if (Object.keys(found).length > 0) return;

        setBusy(true);
        try {
            await bookingAdminApi.updateAppointment(appointment.id, {
                doctorId: Number(doctorId),
                startAt: `${date}T${time.slice(0, 5)}:00`,
                patientName: patientName.trim(),
                phone,
                comment: comment.trim() || null,
            });
            onSaved(`Запись ${patientName.trim()} изменена.`);
        } catch (error) {
            setErrors(getValidationErrors(error));
            setMessage(getApiErrorMessage(error, 'Не удалось сохранить.'));
            setBusy(false);
        }
    };

    const doctorOptions = doctors.data ?? [];

    return (
        <Dialog title="Изменить запись" onClose={onClose} wide>
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
                {message && (
                    <p className={styles.alert} role="alert">
                        {message}
                    </p>
                )}

                <p className={styles.muted}>{appointment.serviceTitle}</p>

                <div className={styles.grid2}>
                    <Field label="Специалист" htmlFor="edit-doctor">
                        <select
                            id="edit-doctor"
                            className="admin-input"
                            value={doctorId}
                            onChange={(e) => {
                                setDoctorId(e.target.value);
                                setTime('');
                            }}
                        >
                            {!doctorOptions.some((doctor) => String(doctor.id) === doctorId) && <option value={doctorId}>{appointment.doctorName}</option>}
                            {doctorOptions.map((doctor) => (
                                <option key={doctor.id} value={doctor.id}>
                                    {getDoctorFullName(doctor)}
                                </option>
                            ))}
                        </select>
                    </Field>
                    <Field label="День" htmlFor="edit-date" required>
                        <input
                            id="edit-date"
                            type="date"
                            className="admin-input"
                            value={date}
                            min={clinicToday()}
                            onChange={(e) => {
                                setChosenDate(e.target.value);
                                setTime('');
                            }}
                        />
                    </Field>
                </div>

                <Field label="Время" htmlFor="edit-time" hint="Любое свободное время смены, шаг 5 минут" error={errors.startAt}>
                    <input id="edit-time" type="time" step={300} className="admin-input" value={time} onChange={(e) => setTime(e.target.value)} />
                </Field>

                {isPast && <p className={styles.note}>Запись на прошедшее время. Выберите новый день и время.</p>}

                {slots.error ? (
                    <p className={styles.alert} role="alert">
                        {getApiErrorMessage(slots.error, 'Не удалось загрузить свободное время.')}
                    </p>
                ) : (
                    slots.data &&
                    !slots.isLoading &&
                    slots.data.length === 0 && (
                        <p className={styles.muted}>На этот день свободного времени нет: у специалиста нет смены, всё занято или время уже прошло. Выберите другой день.</p>
                    )
                )}

                {doctorId && (slots.data ?? []).length > 0 && (
                    <div className={styles.times}>
                        {(slots.data ?? []).map((slot) => {
                            const value = timePart(slot.startAt);
                            return (
                                <button key={slot.startAt} type="button" className={`${styles.time} ${time === value ? styles.timeOn : ''}`} onClick={() => setTime(value)}>
                                    {value}
                                </button>
                            );
                        })}
                    </div>
                )}

                <div className={styles.grid2}>
                    <Field label="Пациент" htmlFor="edit-name" required error={errors.patientName}>
                        <input id="edit-name" className="admin-input" value={patientName} maxLength={100} onChange={(e) => setPatientName(e.target.value)} />
                    </Field>
                    <Field label="Телефон" htmlFor="edit-phone" required error={errors.phone}>
                        <input id="edit-phone" type="tel" className="admin-input" value={phone} maxLength={30} onChange={(e) => setPhone(e.target.value)} />
                    </Field>
                </div>

                <Field label="Комментарий" htmlFor="edit-comment">
                    <input id="edit-comment" className="admin-input" value={comment} maxLength={500} onChange={(e) => setComment(e.target.value)} />
                </Field>

                <div className={styles.actions}>
                    <button type="submit" className="btn btn--accent" disabled={busy}>
                        {busy ? 'Сохраняем…' : 'Сохранить'}
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
                        Отмена
                    </button>
                </div>
            </form>
        </Dialog>
    );
};
