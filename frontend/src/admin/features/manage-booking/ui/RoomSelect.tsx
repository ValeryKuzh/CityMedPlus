import React from 'react';
import { useLocationTitle } from '../lib/use-location-title';
import type { IRoom } from '../model/room';

interface IRoomSelectProps {
    id: string;
    rooms: IRoom[];
    value: string;
    onChange: (value: string) => void;
    /** Подпись пустого варианта */
    placeholder: string;
    /** Показать в списке, даже если кабинет выключен (уже выбран раньше) */
    keepRoomId?: number;
    invalid?: boolean;
}

/** Кабинеты, сгруппированные по помещениям; выключенные не предлагаются. */
export const RoomSelect: React.FC<IRoomSelectProps> = ({ id, rooms, value, onChange, placeholder, keepRoomId, invalid = false }) => {
    const locationTitle = useLocationTitle();
    const available = rooms.filter((room) => room.isActive || room.id === keepRoomId);
    const locations = [...new Set(available.map((room) => room.locationId))];

    return (
        <select id={id} className="admin-input" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid}>
            <option value="">{placeholder}</option>
            {locations.map((locationId) => (
                <optgroup key={locationId} label={locationTitle(locationId)}>
                    {available
                        .filter((room) => room.locationId === locationId)
                        .map((room) => (
                            <option key={room.id} value={room.id}>
                                {room.title}
                                {room.isActive ? '' : ' (выключен)'}
                            </option>
                        ))}
                </optgroup>
            ))}
        </select>
    );
};
