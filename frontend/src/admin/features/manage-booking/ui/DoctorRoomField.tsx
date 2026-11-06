import React from 'react';
import { Field } from '@/admin/shared/ui/field';
import type { IDoctorRoom } from '../model/doctor-room';
import type { IRoom } from '../model/room';
import { RoomSelect } from './RoomSelect';
import styles from './DoctorRoomField.module.css';

export interface IDoctorRoomValue {
    /** id кабинета строкой; '' — не закреплён */
    roomId: string;
    /** Перенести будущие смены в новый кабинет */
    moveFutureShifts: boolean;
}

interface IDoctorRoomFieldProps {
    rooms: IRoom[];
    /** Сохранённое закрепление (null — ещё нет) */
    current: IDoctorRoom | null;
    value: IDoctorRoomValue;
    onChange: (value: IDoctorRoomValue) => void;
}

/** Закреплённый кабинет специалиста: в него ставятся новые смены, при смене можно перенести и будущие. */
export const DoctorRoomField: React.FC<IDoctorRoomFieldProps> = ({ rooms, current, value, onChange }) => {
    const changed = current !== null && value.roomId !== '' && value.roomId !== String(current.roomId);

    return (
        <div className={styles.root}>
            <Field label="Кабинет" htmlFor="doctor-room" hint="Новые смены в расписании сразу ставятся в этот кабинет">
                <RoomSelect
                    id="doctor-room"
                    rooms={rooms}
                    value={value.roomId}
                    onChange={(roomId) => onChange({ ...value, roomId })}
                    placeholder="Не закреплён"
                    keepRoomId={current?.roomId}
                />
            </Field>

            {current && !current.roomIsActive && value.roomId === String(current.roomId) && (
                <p className={styles.warning}>Кабинет выключен — новые смены в него не поставить. Выберите другой.</p>
            )}

            {changed && (
                <label className={styles.check}>
                    <input type="checkbox" checked={value.moveFutureShifts} onChange={(e) => onChange({ ...value, moveFutureShifts: e.target.checked })} />
                    <span>
                        Перенести будущие смены в новый кабинет
                        <span className={styles.hint}>
                            Записанным пациентам стоит сообщить новый кабинет. Дни, когда новый кабинет занят, останутся в «{current.roomTitle}».
                        </span>
                    </span>
                </label>
            )}
        </div>
    );
};
