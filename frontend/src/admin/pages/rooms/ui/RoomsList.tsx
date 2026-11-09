import React, { useState, type FormEvent } from 'react';
import { useClinic } from '@/entities/clinic';
import { Icon } from '@/shared/ui/icon';
import type { IRoom } from '@/admin/features/manage-booking';
import { Switch } from '@/admin/shared/ui/switch';
import styles from './RoomsPage.module.css';

interface IRoomsListProps {
    rooms: IRoom[];
    /** Сколько специалистов закреплено за кабинетом, по id кабинета */
    seated: Map<number, number>;
    disabled: boolean;
    onAdd: (locationId: string, title: string) => Promise<boolean>;
    onRename: (room: IRoom, title: string) => void;
    onToggle: (room: IRoom) => void;
    onDelete: (room: IRoom) => void;
}

/** Сами кабинеты: добавить, переименовать, включить или выключить, удалить. */
export const RoomsList: React.FC<IRoomsListProps> = ({ rooms, seated, disabled, onAdd, onRename, onToggle, onDelete }) => {
    const { locations } = useClinic();
    const [pickedLocationId, setLocationId] = useState('');
    const locationId = pickedLocationId || (locations.find((location) => location.isMain) ?? locations[0]).id;
    const [title, setTitle] = useState('');

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        if (!title.trim()) return;
        if (await onAdd(locationId, title.trim())) setTitle('');
    };

    return (
        <>
            <form className={styles.addForm} onSubmit={submit}>
                <select className="admin-input" value={locationId} onChange={(e) => setLocationId(e.target.value)} aria-label="Помещение">
                    {locations.map((location) => (
                        <option key={location.id} value={location.id}>
                            {location.title}
                        </option>
                    ))}
                </select>
                <input className="admin-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Новый кабинет" maxLength={100} aria-label="Название кабинета" />
                <button type="submit" className="btn btn--accent" disabled={disabled || !title.trim()}>
                    <Icon name="plus" strokeWidth={2.2} />
                    Добавить
                </button>
            </form>

            {locations.map((location) => {
                const list = rooms.filter((room) => room.locationId === location.id);
                if (list.length === 0) return null;
                return (
                    <section key={location.id} className={styles.group}>
                        <h3 className={styles.groupTitle}>{location.title}</h3>
                        <ul className={styles.list}>
                            {list.map((room) => (
                                <li key={room.id} className={styles.row}>
                                    <div className={styles.roomMain}>
                                        <input
                                            key={`${room.id}:${room.title}`}
                                            className={`admin-input ${styles.nameInput}`}
                                            defaultValue={room.title}
                                            maxLength={100}
                                            aria-label={`Название кабинета ${room.title}`}
                                            onBlur={(e) => e.target.value.trim() && e.target.value.trim() !== room.title && onRename(room, e.target.value.trim())}
                                            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                                        />
                                        <span className={styles.muted}>{seated.get(room.id) ? `Специалистов: ${seated.get(room.id)}` : 'Никто не закреплён'}</span>
                                    </div>
                                    <div className={styles.controls}>
                                        <Switch checked={room.isActive} disabled={disabled} onChange={() => onToggle(room)} title="Работает" />
                                        <button type="button" className="btn btn--ghost btn--sm" disabled={disabled} onClick={() => onDelete(room)}>
                                            Удалить
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </section>
                );
            })}
        </>
    );
};
