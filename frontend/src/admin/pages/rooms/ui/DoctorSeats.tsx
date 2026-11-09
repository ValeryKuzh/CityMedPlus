import React from 'react';
import { shortName, useLocationTitle, type IDoctorRoom, type IRoom } from '@/admin/features/manage-booking';
import styles from './RoomsPage.module.css';

interface IDoctorSeatsProps {
    doctors: { id: number; name: string; position: string }[];
    rooms: IRoom[];
    assignments: Map<number, IDoctorRoom>;
    disabled: boolean;
    /** null — открепить от кабинета */
    onChange: (doctorId: number, roomId: number | null) => void;
}

/** Кто где сидит: у каждого специалиста один список кабинетов. */
export const DoctorSeats: React.FC<IDoctorSeatsProps> = ({ doctors, rooms, assignments, disabled, onChange }) => {
    const locationTitle = useLocationTitle();
    const active = rooms.filter((room) => room.isActive);
    const locations = [...new Set(active.map((room) => room.locationId))];

    return (
        <ul className={styles.list}>
            {doctors.map((doctor) => {
                const current = assignments.get(doctor.id);
                const currentIsOff = current && !current.roomIsActive;
                return (
                    <li key={doctor.id} className={styles.row}>
                        <span className={styles.who}>
                            <strong>{shortName(doctor.name)}</strong>
                            <span className={styles.muted}>{doctor.position}</span>
                        </span>
                        <select
                            className={`admin-input ${styles.select}`}
                            value={current ? String(current.roomId) : ''}
                            disabled={disabled}
                            aria-label={`Кабинет: ${doctor.name}`}
                            onChange={(e) => onChange(doctor.id, e.target.value ? Number(e.target.value) : null)}
                        >
                            <option value="">Не закреплён</option>
                            {currentIsOff && (
                                <option value={current.roomId}>
                                    {current.roomTitle} (выключен)
                                </option>
                            )}
                            {locations.map((locationId) => (
                                <optgroup key={locationId} label={locationTitle(locationId)}>
                                    {active
                                        .filter((room) => room.locationId === locationId)
                                        .map((room) => (
                                            <option key={room.id} value={room.id}>
                                                {room.title}
                                            </option>
                                        ))}
                                </optgroup>
                            ))}
                        </select>
                    </li>
                );
            })}
        </ul>
    );
};
