import React, { useMemo, useState } from 'react';
import { clinicNow, datePart, formatDayLong, timePart, useAsyncData } from '@/shared/lib';
import { Dialog } from '@/admin/shared/ui/dialog';
import { getApiErrorMessage } from '@/admin/shared/lib';
import { bookingAdminApi } from '../api/booking-admin.api';
import { buildShiftTimeline } from '../lib/build-shift-timeline';
import type { IAppointment } from '../model/appointment';
import type { IShift } from '../model/shift';
import { AppointmentEditDialog } from './AppointmentEditDialog';
import { ShiftTimeline } from './ShiftTimeline';
import styles from './BookingDialogs.module.css';

const noop = () => undefined;

interface IShiftScheduleDialogProps {
    shift: IShift;
    doctorName: string;
    /** Открыть правку самой смены (время, кабинет, специалист) */
    onEditShift: () => void;
    /** Записи изменены — расписание за диалогом нужно перечитать */
    onChanged: () => void;
    onClose: () => void;
}

/** Приём специалиста в одну смену: записи по времени и свободные окна между ними. */
export const ShiftScheduleDialog: React.FC<IShiftScheduleDialogProps> = ({ shift, doctorName, onEditShift, onChanged, onClose }) => {
    const [version, setVersion] = useState(0);
    const [editing, setEditing] = useState<IAppointment | null>(null);
    const day = datePart(shift.startAt);

    const appointments = useAsyncData(`admin-shift-schedule:${shift.id}:${version}`, () =>
        bookingAdminApi.getAppointments({ from: day, to: day, doctorId: shift.doctorId }),
    );
    const rows = useMemo(() => buildShiftTimeline(shift, appointments.data ?? [], clinicNow()), [shift, appointments.data]);

    const booked = rows.reduce((sum, row) => sum + (row.kind === 'appointment' ? row.appointment.durationMinutes : 0), 0);
    const free = rows.reduce((sum, row) => sum + (row.kind === 'free' ? row.minutes : 0), 0);
    const count = rows.filter((row) => row.kind === 'appointment').length;

    return (
        <>
            <Dialog title={doctorName} onClose={editing ? noop : onClose} wide>
                <div className={styles.form}>
                    <p className={styles.muted}>
                        {formatDayLong(day)}, {timePart(shift.startAt)}–{timePart(shift.endAt)} · {shift.roomTitle}
                    </p>

                    {appointments.error ? (
                        <p className={styles.alert} role="alert">
                            {getApiErrorMessage(appointments.error, 'Не удалось загрузить записи.')}
                        </p>
                    ) : !appointments.data ? (
                        <p className={styles.muted}>Загружаем…</p>
                    ) : (
                        <>
                            <p className={styles.shiftStats}>
                                Записей: <strong>{count}</strong> · занято <strong>{booked}</strong> мин · свободно <strong>{free}</strong> мин
                            </p>
                            <ShiftTimeline rows={rows} ariaLabel="Расписание смены" onEdit={setEditing} />
                        </>
                    )}

                    <div className={styles.actions}>
                        <button type="button" className="btn btn--ghost" onClick={onEditShift}>
                            Изменить смену
                        </button>
                        <button type="button" className="btn btn--ghost" onClick={onClose}>
                            Закрыть
                        </button>
                    </div>
                </div>
            </Dialog>

            {editing && (
                <AppointmentEditDialog
                    appointment={editing}
                    onClose={() => setEditing(null)}
                    onSaved={() => {
                        setEditing(null);
                        setVersion((value) => value + 1);
                        onChanged();
                    }}
                />
            )}
        </>
    );
};
