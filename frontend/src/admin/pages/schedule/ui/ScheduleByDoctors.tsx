import React from 'react';
import { datePart, formatDayMonth } from '@/shared/lib';
import { shortName, type IDoctorRoom, type IShift } from '@/admin/features/manage-booking';
import { AddShiftButton } from './AddShiftButton';
import { ShiftChip } from './ShiftChip';
import { WeekHeader } from './WeekHeader';
import type { ScheduleTarget } from './schedule-target';
import styles from './SchedulePage.module.css';

interface IScheduleByDoctorsProps {
    days: string[];
    today: string;
    shifts: IShift[];
    doctors: { id: number; name: string }[];
    /** Закреплённый кабинет специалиста — подпись в строке */
    assignments: Map<number, IDoctorRoom>;
    onOpen: (shift: IShift) => void;
    onAdd: (date: string, target: ScheduleTarget) => void;
}

/** Неделя по специалистам: строка на специалиста, в клетке дня его смена и кабинет. */
export const ScheduleByDoctors: React.FC<IScheduleByDoctorsProps> = ({ days, today, shifts, doctors, assignments, onOpen, onAdd }) => (
    <div className={styles.grid}>
        <WeekHeader days={days} today={today} />
        {doctors.map((doctor) => (
            <React.Fragment key={doctor.id}>
                <div className={styles.rowHead}>
                    <span className={styles.rowTitle}>{shortName(doctor.name)}</span>
                    <span className={styles.rowMeta}>{assignments.get(doctor.id)?.roomTitle ?? 'Кабинет не закреплён'}</span>
                </div>
                {days.map((day) => (
                    <div key={day} className={`${styles.cell} ${day < today ? styles.cellPast : ''}`}>
                        {shifts
                            .filter((shift) => shift.doctorId === doctor.id && datePart(shift.startAt) === day)
                            .map((shift) => (
                                <ShiftChip key={shift.id} shift={shift} caption={shift.roomTitle} ownerName={doctor.name} onOpen={() => onOpen(shift)} />
                            ))}
                        {day >= today && <AddShiftButton label={`Смена: ${doctor.name}, ${formatDayMonth(day)}`} onClick={() => onAdd(day, { doctorId: doctor.id })} />}
                    </div>
                ))}
            </React.Fragment>
        ))}
    </div>
);
