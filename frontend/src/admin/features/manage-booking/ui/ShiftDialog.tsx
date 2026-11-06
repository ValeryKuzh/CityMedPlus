import React, { useState, type FormEvent } from 'react';
import { datePart, timePart } from '@/shared/lib';
import { Field } from '@/admin/shared/ui/field';
import { Dialog } from '@/admin/shared/ui/dialog';
import { getApiErrorMessage, getValidationErrors } from '@/admin/shared/lib';
import { bookingAdminApi } from '../api/booking-admin.api';
import type { IDoctorRoom } from '../model/doctor-room';
import type { IRoom } from '../model/room';
import { RoomSelect } from './RoomSelect';
import type { IShift } from '../model/shift';
import styles from './BookingDialogs.module.css';

interface IShiftDialogProps {
    /** Смена для правки; null — новая */
    shift: IShift | null;
    /** Значения новой смены (день и кабинет из клетки расписания) */
    defaults: { date: string; roomId?: number; doctorId?: number };
    doctors: { id: number; name: string; isActive: boolean }[];
    rooms: IRoom[];
    /** Закреплённые кабинеты по id специалиста — подставляются в новую смену */
    assignments: Map<number, IDoctorRoom>;
    onClose: () => void;
    onSaved: (message: string) => void;
}

// Частые смены — одним нажатием
const PRESETS = [
    { label: '8–14', start: '08:00', end: '14:00' },
    { label: '14–20', start: '14:00', end: '20:00' },
    { label: '9–15', start: '09:00', end: '15:00' },
    { label: '10–16', start: '10:00', end: '16:00' },
    { label: '8–20', start: '08:00', end: '20:00' },
];

export const ShiftDialog: React.FC<IShiftDialogProps> = ({ shift, defaults, doctors, rooms, assignments, onClose, onSaved }) => {
    const [doctorId, setDoctorId] = useState(String(shift?.doctorId ?? defaults.doctorId ?? ''));
    const [roomId, setRoomId] = useState(String(shift?.roomId ?? defaults.roomId ?? (defaults.doctorId ? assignments.get(defaults.doctorId)?.roomId : undefined) ?? ''));
    const [date, setDate] = useState(shift ? datePart(shift.startAt) : defaults.date);
    const [start, setStart] = useState(shift ? timePart(shift.startAt) : '08:00');
    const [end, setEnd] = useState(shift ? timePart(shift.endAt) : '14:00');
    const [repeatWeeks, setRepeatWeeks] = useState('0');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [message, setMessage] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const assigned = doctorId ? assignments.get(Number(doctorId)) : undefined;

    // Новая смена: выбрали специалиста — подставляем его кабинет (из клетки расписания кабинет уже задан)
    const changeDoctor = (value: string) => {
        setDoctorId(value);
        const room = value ? assignments.get(Number(value)) : undefined;
        if (!shift && room?.roomIsActive && !defaults.roomId) setRoomId(String(room.roomId));
    };

    const roomHint = !assigned
        ? doctorId
            ? 'За специалистом кабинет не закреплён — закрепить можно в его карточке'
            : undefined
        : String(assigned.roomId) === roomId
          ? 'Закреплённый кабинет специалиста'
          : `Закреплённый кабинет — «${assigned.roomTitle}». Эта смена будет в другом.`;

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        const found: Record<string, string> = {};
        if (!doctorId) found.doctorId = 'Выберите специалиста';
        if (!roomId) found.roomId = 'Выберите кабинет';
        if (end <= start) found.endTime = 'Конец смены позже начала';
        setErrors(found);
        setMessage(null);
        if (Object.keys(found).length > 0) return;

        setBusy(true);
        const request = {
            doctorId: Number(doctorId),
            roomId: Number(roomId),
            date,
            startTime: `${start}:00`,
            endTime: `${end}:00`,
            repeatWeeks: Number(repeatWeeks),
        };
        try {
            if (shift) {
                await bookingAdminApi.updateShift(shift.id, request);
                onSaved('Смена изменена.');
            } else {
                const created = await bookingAdminApi.createShift(request);
                onSaved(created.length > 1 ? `Добавлено смен: ${created.length}.` : 'Смена добавлена.');
            }
        } catch (error) {
            setErrors(getValidationErrors(error));
            setMessage(getApiErrorMessage(error, 'Не удалось сохранить смену.'));
            setBusy(false);
        }
    };

    const handleDelete = async () => {
        if (!shift || !window.confirm('Удалить смену? Записей в ней нет — удаление безопасно.')) return;
        setBusy(true);
        try {
            await bookingAdminApi.deleteShift(shift.id);
            onSaved('Смена удалена.');
        } catch (error) {
            setMessage(getApiErrorMessage(error, 'Не удалось удалить смену.'));
            setBusy(false);
        }
    };

    return (
        <Dialog title={shift ? 'Смена' : 'Новая смена'} onClose={onClose}>
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
                {message && (
                    <p className={styles.alert} role="alert">
                        {message}
                    </p>
                )}

                <Field label="Специалист" htmlFor="shift-doctor" required error={errors.doctorId}>
                    <select id="shift-doctor" className="admin-input" value={doctorId} onChange={(e) => changeDoctor(e.target.value)} aria-invalid={Boolean(errors.doctorId)}>
                        <option value="">Выберите специалиста</option>
                        {doctors
                            .filter((doctor) => doctor.isActive || String(doctor.id) === doctorId)
                            .map((doctor) => (
                                <option key={doctor.id} value={doctor.id}>
                                    {doctor.name}
                                </option>
                            ))}
                    </select>
                </Field>

                <Field label="Кабинет" htmlFor="shift-room" required error={errors.roomId} hint={roomHint}>
                    <RoomSelect
                        id="shift-room"
                        rooms={rooms}
                        value={roomId}
                        onChange={setRoomId}
                        placeholder="Выберите кабинет"
                        keepRoomId={shift?.roomId}
                        invalid={Boolean(errors.roomId)}
                    />
                </Field>

                <div className={styles.grid3}>
                    <Field label="День" htmlFor="shift-date" required error={errors.date}>
                        <input id="shift-date" type="date" className="admin-input" value={date} onChange={(e) => setDate(e.target.value)} />
                    </Field>
                    <Field label="Начало" htmlFor="shift-start" required>
                        <input id="shift-start" type="time" step={300} className="admin-input" value={start} onChange={(e) => setStart(e.target.value)} />
                    </Field>
                    <Field label="Конец" htmlFor="shift-end" required error={errors.endTime}>
                        <input id="shift-end" type="time" step={300} className="admin-input" value={end} onChange={(e) => setEnd(e.target.value)} aria-invalid={Boolean(errors.endTime)} />
                    </Field>
                </div>

                <div className={styles.presets} role="group" aria-label="Частые смены">
                    {PRESETS.map((preset) => (
                        <button
                            key={preset.label}
                            type="button"
                            className={`${styles.preset} ${start === preset.start && end === preset.end ? styles.presetOn : ''}`}
                            onClick={() => {
                                setStart(preset.start);
                                setEnd(preset.end);
                            }}
                        >
                            {preset.label}
                        </button>
                    ))}
                </div>

                {!shift && (
                    <Field label="Повторить" htmlFor="shift-repeat" hint="Та же смена в тот же день недели — удобно для постоянного графика">
                        <select id="shift-repeat" className="admin-input" value={repeatWeeks} onChange={(e) => setRepeatWeeks(e.target.value)}>
                            <option value="0">Только этот день</option>
                            {[1, 2, 3, 4, 8, 12].map((weeks) => (
                                <option key={weeks} value={weeks}>
                                    Ещё {weeks} {weeks === 1 ? 'неделю' : weeks < 5 ? 'недели' : 'недель'}
                                </option>
                            ))}
                        </select>
                    </Field>
                )}

                {shift && shift.appointmentsCount > 0 && (
                    <p className={styles.note}>
                        В смене записей: {shift.appointmentsCount}. Время можно менять, только если все записи в него помещаются.
                    </p>
                )}

                <div className={styles.actions}>
                    <button type="submit" className="btn btn--accent" disabled={busy}>
                        {busy ? 'Сохраняем…' : shift ? 'Сохранить' : 'Добавить смену'}
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
                        Отмена
                    </button>
                    {shift && (
                        <button type="button" className={`btn btn--danger btn--sm ${styles.right}`} onClick={handleDelete} disabled={busy || shift.appointmentsCount > 0}>
                            Удалить смену
                        </button>
                    )}
                </div>
            </form>
        </Dialog>
    );
};
