import React, { useMemo, useState, type FormEvent } from 'react';
import { bookingApi, normalizePhone } from '@/entities/booking';
import { getDoctorFullName } from '@/entities/doctor';
import { clinicToday, timePart, useAsyncData } from '@/shared/lib';
import { catalogAdminApi } from '@/admin/features/manage-catalog';
import { doctorsAdminApi } from '@/admin/features/manage-doctors';
import { Dialog } from '@/admin/shared/ui/dialog';
import { Field } from '@/admin/shared/ui/field';
import { getApiErrorMessage, getValidationErrors } from '@/admin/shared/lib';
import { bookingAdminApi } from '../api/booking-admin.api';
import styles from './BookingDialogs.module.css';

interface IManualBookingDialogProps {
    onClose: () => void;
    onSaved: (message: string) => void;
}

/**
 * Запись по телефону. Предлагаем то же «плотное» время, что видят пациенты, но менеджер
 * может указать и своё — сервер проверит, что оно свободно и попадает в смену.
 */
export const ManualBookingDialog: React.FC<IManualBookingDialogProps> = ({ onClose, onSaved }) => {
    const [serviceId, setServiceId] = useState('');
    const [doctorId, setDoctorId] = useState('');
    const [date, setDate] = useState(clinicToday());
    const [time, setTime] = useState('');
    const [patientName, setPatientName] = useState('');
    const [phone, setPhone] = useState('');
    const [comment, setComment] = useState('');
    const [confirmed, setConfirmed] = useState(true);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [message, setMessage] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const services = useAsyncData('admin-manual-services', () => catalogAdminApi.getServices());
    const directions = useAsyncData('admin-manual-directions', () => catalogAdminApi.getDirections());

    const bookable = useMemo(() => (services.data ?? []).filter((service) => service.isActive && service.durationMinutes), [services.data]);
    const service = bookable.find((item) => String(item.id) === serviceId);
    const specialtyId = directions.data?.find((direction) => direction.id === service?.directionId)?.specialtyId ?? null;

    const doctors = useAsyncData(`admin-manual-doctors:${specialtyId ?? 'none'}`, () =>
        specialtyId ? doctorsAdminApi.getBySpecialty(specialtyId) : Promise.resolve([]),
    );
    const slots = useAsyncData(`admin-manual-slots:${serviceId}:${doctorId}:${date}`, () =>
        service?.isOnlineBookable && doctorId
            ? bookingApi.getSlots({ serviceId: Number(serviceId), doctorId: Number(doctorId), from: date, to: date }).catch(() => [])
            : Promise.resolve([]),
    );

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        const found: Record<string, string> = {};
        if (!serviceId) found.serviceId = 'Выберите услугу';
        if (!doctorId) found.doctorId = 'Выберите специалиста';
        if (!time) found.startAt = 'Выберите или впишите время';
        if (!patientName.trim()) found.patientName = 'Укажите имя пациента';
        if (!normalizePhone(phone)) found.phone = 'Белорусский номер, например +375 29 123-45-67';
        setErrors(found);
        setMessage(null);
        if (Object.keys(found).length > 0) return;

        setBusy(true);
        try {
            const created = await bookingAdminApi.createAppointment({
                serviceId: Number(serviceId),
                doctorId: Number(doctorId),
                startAt: `${date}T${time}:00`,
                patientName: patientName.trim(),
                phone,
                comment: comment.trim() || null,
                confirmed,
            });
            onSaved(`${created.patientName} записан(а) на ${timePart(created.startAt)}.`);
        } catch (error) {
            setErrors(getValidationErrors(error));
            setMessage(getApiErrorMessage(error, 'Не удалось записать.'));
            setBusy(false);
        }
    };

    return (
        <Dialog title="Запись по телефону" onClose={onClose} wide>
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
                {message && (
                    <p className={styles.alert} role="alert">
                        {message}
                    </p>
                )}

                <div className={styles.grid2}>
                    <Field label="Услуга" htmlFor="manual-service" required error={errors.serviceId}>
                        <select
                            id="manual-service"
                            className="admin-input"
                            value={serviceId}
                            onChange={(e) => {
                                setServiceId(e.target.value);
                                setDoctorId('');
                                setTime('');
                            }}
                        >
                            <option value="">Выберите услугу</option>
                            {bookable.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.directionTitle} — {item.title} ({item.durationMinutes} мин)
                                </option>
                            ))}
                        </select>
                    </Field>
                    <Field label="Специалист" htmlFor="manual-doctor" required error={errors.doctorId}>
                        <select
                            id="manual-doctor"
                            className="admin-input"
                            value={doctorId}
                            disabled={!service}
                            onChange={(e) => {
                                setDoctorId(e.target.value);
                                setTime('');
                            }}
                        >
                            <option value="">{service && doctors.data?.length === 0 ? 'Нет специалистов направления' : 'Выберите специалиста'}</option>
                            {(doctors.data ?? []).map((doctor) => (
                                <option key={doctor.id} value={doctor.id}>
                                    {getDoctorFullName(doctor)}
                                </option>
                            ))}
                        </select>
                    </Field>
                </div>

                <div className={styles.grid2}>
                    <Field label="День" htmlFor="manual-date" required>
                        <input
                            id="manual-date"
                            type="date"
                            className="admin-input"
                            value={date}
                            min={clinicToday()}
                            onChange={(e) => {
                                setDate(e.target.value);
                                setTime('');
                            }}
                        />
                    </Field>
                    <Field label="Своё время" htmlFor="manual-time" hint="Любое свободное время смены, шаг 5 минут" error={errors.startAt}>
                        <input id="manual-time" type="time" step={300} className="admin-input" value={time} onChange={(e) => setTime(e.target.value)} />
                    </Field>
                </div>

                {doctorId && (
                    <div>
                        <p className={styles.muted}>
                            {slots.isLoading
                                ? 'Ищем свободное время…'
                                : (slots.data ?? []).length > 0
                                  ? 'Удобное для расписания время (без «дыр» между приёмами):'
                                  : 'Свободного времени по сетке нет — впишите своё, если знаете окно.'}
                        </p>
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
                    </div>
                )}

                <div className={styles.grid2}>
                    <Field label="Пациент" htmlFor="manual-name" required error={errors.patientName}>
                        <input id="manual-name" className="admin-input" value={patientName} maxLength={100} onChange={(e) => setPatientName(e.target.value)} />
                    </Field>
                    <Field label="Телефон" htmlFor="manual-phone" required error={errors.phone}>
                        <input id="manual-phone" type="tel" className="admin-input" value={phone} maxLength={30} onChange={(e) => setPhone(e.target.value)} placeholder="+375 (29) 123-45-67" />
                    </Field>
                </div>

                <Field label="Комментарий" htmlFor="manual-comment">
                    <input id="manual-comment" className="admin-input" value={comment} maxLength={500} onChange={(e) => setComment(e.target.value)} />
                </Field>

                <label className={styles.checkbox}>
                    <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
                    Сразу подтверждена — с пациентом уже договорились
                </label>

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
