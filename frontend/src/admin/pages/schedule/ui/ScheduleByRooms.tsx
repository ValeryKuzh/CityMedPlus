import React from 'react';
import { datePart, formatDayMonth } from '@/shared/lib';
import { shortName, useLocationTitle, type IRoom, type IShift } from '@/admin/features/manage-booking';
import { AddShiftButton } from './AddShiftButton';
import { ShiftChip } from './ShiftChip';
import { WeekHeader } from './WeekHeader';
import type { ScheduleTarget } from './schedule-target';
import styles from './SchedulePage.module.css';

interface IScheduleByRoomsProps {
    days: string[];
    today: string;
    shifts: IShift[];
    rooms: IRoom[];
    /** Имена специалистов по id */
    doctorNames: Map<number, string>;
    /** Кто закреплён за кабинетом, по id кабинета */
    seated: Map<number, number[]>;
    onOpen: (shift: IShift) => void;
    onAdd: (date: string, target: ScheduleTarget) => void;
}

/** Неделя по кабинетам: строка на кабинет, в клетке дня смены тех, кто в нём принимает. */
export const ScheduleByRooms: React.FC<IScheduleByRoomsProps> = ({ days, today, shifts, rooms, doctorNames, seated, onOpen, onAdd }) => {
    const locationTitle = useLocationTitle();
    const locations = [...new Set(rooms.map((room) => room.locationId))];

    return (
        <div className={styles.grid}>
            <WeekHeader days={days} today={today} />
            {locations.map((locationId) => (
                <React.Fragment key={locationId}>
                    <div className={styles.locationRow}>{locationTitle(locationId)}</div>
                    {rooms
                        .filter((room) => room.locationId === locationId)
                        .map((room) => {
                            const owners = seated.get(room.id) ?? [];
                            return (
                                <React.Fragment key={room.id}>
                                    <div className={styles.rowHead}>
                                        <span className={`${styles.rowTitle} ${room.isActive ? '' : styles.rowOff}`}>{room.title}</span>
                                        <span className={styles.rowMeta}>{owners.length > 0 ? owners.map((id) => shortName(doctorNames.get(id) ?? '')).join(', ') : 'Никто не закреплён'}</span>
                                    </div>
                                    {days.map((day) => (
                                        <div key={day} className={`${styles.cell} ${day < today ? styles.cellPast : ''}`}>
                                            {shifts
                                                .filter((shift) => shift.roomId === room.id && datePart(shift.startAt) === day)
                                                .map((shift) => {
                                                    const name = doctorNames.get(shift.doctorId) ?? `Специалист #${shift.doctorId}`;
                                                    return <ShiftChip key={shift.id} shift={shift} caption={shortName(name)} ownerName={name} onOpen={() => onOpen(shift)} />;
                                                })}
                                            {day >= today && room.isActive && (
                                                <AddShiftButton
                                                    label={`Смена: ${room.title}, ${formatDayMonth(day)}`}
                                                    onClick={() => onAdd(day, { roomId: room.id, doctorId: owners.length === 1 ? owners[0] : undefined })}
                                                />
                                            )}
                                        </div>
                                    ))}
                                </React.Fragment>
                            );
                        })}
                </React.Fragment>
            ))}
        </div>
    );
};
