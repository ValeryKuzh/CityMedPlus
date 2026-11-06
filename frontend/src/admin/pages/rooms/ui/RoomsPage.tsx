import React, { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CLINIC } from '@/shared/config';
import { useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { bookingAdminApi, shortName, useDoctorNames, useDoctorRooms, type IRoom } from '@/admin/features/manage-booking';
import { getApiErrorMessage } from '@/admin/shared/lib';
import { PageHeader } from '@/admin/shared/ui/page-header';
import styles from '../../schedule/ui/SchedulePage.module.css';
import own from './RoomsPage.module.css';

/** Кабинеты по помещениям: в каждом одновременно работает один специалист. */
export const RoomsPage: React.FC = () => {
    const [version, setVersion] = useState(0);
    const rooms = useAsyncData(`admin-rooms-page:${version}`, () => bookingAdminApi.getRooms());
    const doctors = useDoctorNames();
    const doctorRooms = useDoctorRooms(version);

    // Кто закреплён за кабинетом (удалённые из каталога не показываем)
    const doctorsOf = (roomId: number) =>
        [...doctorRooms.byDoctor.values()]
            .filter((assignment) => assignment.roomId === roomId && doctors.names.has(assignment.doctorId))
            .map((assignment) => ({ id: assignment.doctorId, name: doctors.names.get(assignment.doctorId)! }));
    const [locationId, setLocationId] = useState(CLINIC.locations.find((location) => location.isMain)?.id ?? CLINIC.locations[0].id);
    const [title, setTitle] = useState('');
    const [editing, setEditing] = useState<{ id: number; title: string } | null>(null);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [busy, setBusy] = useState(false);

    const run = async (action: () => Promise<unknown>, success: string) => {
        setBusy(true);
        try {
            await action();
            setMessage({ type: 'success', text: success });
            setVersion((value) => value + 1);
            return true;
        } catch (error) {
            setMessage({ type: 'error', text: getApiErrorMessage(error) });
            return false;
        } finally {
            setBusy(false);
        }
    };

    const add = async (event: FormEvent) => {
        event.preventDefault();
        if (!title.trim()) return;
        if (await run(() => bookingAdminApi.createRoom({ locationId, title: title.trim(), isActive: true }), `Кабинет «${title.trim()}» добавлен.`)) {
            setTitle('');
        }
    };

    const save = async (room: IRoom) => {
        if (!editing?.title.trim()) return;
        if (await run(() => bookingAdminApi.updateRoom(room.id, { ...room, title: editing.title.trim() }), 'Название сохранено.')) {
            setEditing(null);
        }
    };

    return (
        <>
            <PageHeader
                title="Кабинеты"
                description="У каждого специалиста свой закреплённый кабинет — он выбирается в карточке специалиста. В одном кабинете одновременно работает только один специалист."
                back={
                    <Link to="/schedule" className={own.back}>
                        <Icon name="arrowLeft" size={16} strokeWidth={2.2} />
                        Расписание
                    </Link>
                }
            />

            {message && (
                <div className={`${styles.message} ${message.type === 'error' ? styles.messageError : ''}`} role="status">
                    <Icon name={message.type === 'error' ? 'alert' : 'check'} size={18} strokeWidth={2.2} />
                    <span>{message.text}</span>
                    <button type="button" className={styles.messageClose} onClick={() => setMessage(null)} aria-label="Закрыть">
                        <Icon name="close" size={16} strokeWidth={2.2} />
                    </button>
                </div>
            )}

            <form className={own.addForm} onSubmit={add}>
                <select className="admin-input" value={locationId} onChange={(e) => setLocationId(e.target.value)} aria-label="Помещение">
                    {CLINIC.locations.map((location) => (
                        <option key={location.id} value={location.id}>
                            {location.title}
                        </option>
                    ))}
                </select>
                <input className="admin-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Например: Кабинет 5" maxLength={100} aria-label="Название кабинета" />
                <button type="submit" className="btn btn--accent" disabled={busy || !title.trim()}>
                    <Icon name="plus" strokeWidth={2.2} />
                    Добавить
                </button>
            </form>

            {rooms.error ? (
                <div className={styles.state}>{getApiErrorMessage(rooms.error)}</div>
            ) : !rooms.data ? (
                <div className={styles.state}>Загружаем…</div>
            ) : (
                CLINIC.locations.map((location) => {
                    const list = rooms.data!.filter((room) => room.locationId === location.id);
                    return (
                        <section key={location.id} className={own.group}>
                            <h2 className={own.groupTitle}>{location.title}</h2>
                            {list.length === 0 ? (
                                <p className={own.empty}>Кабинетов пока нет.</p>
                            ) : (
                                <ul className={own.list}>
                                    {list.map((room) => (
                                        <li key={room.id} className={`${own.row} ${room.isActive ? '' : own.rowOff}`}>
                                            {editing?.id === room.id ? (
                                                <input
                                                    className="admin-input"
                                                    value={editing.title}
                                                    maxLength={100}
                                                    autoFocus
                                                    onChange={(e) => setEditing({ id: room.id, title: e.target.value })}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') save(room);
                                                        if (e.key === 'Escape') setEditing(null);
                                                    }}
                                                    aria-label="Название кабинета"
                                                />
                                            ) : (
                                                <span className={own.info}>
                                                    <span className={own.title}>
                                                        {room.title}
                                                        {!room.isActive && <span className={own.badge}>выключен</span>}
                                                    </span>
                                                    <span className={own.doctors}>
                                                        {doctorsOf(room.id).length === 0
                                                            ? 'Ни за кем не закреплён'
                                                            : doctorsOf(room.id).map((doctor, index) => (
                                                                  <React.Fragment key={doctor.id}>
                                                                      {index > 0 && ', '}
                                                                      <Link to={`/doctors/${doctor.id}`}>{shortName(doctor.name)}</Link>
                                                                  </React.Fragment>
                                                              ))}
                                                    </span>
                                                </span>
                                            )}
                                            <div className={own.actions}>
                                                {editing?.id === room.id ? (
                                                    <>
                                                        <button type="button" className="btn btn--primary btn--sm" onClick={() => save(room)} disabled={busy}>
                                                            Сохранить
                                                        </button>
                                                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(null)}>
                                                            Отмена
                                                        </button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing({ id: room.id, title: room.title })}>
                                                            Переименовать
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="btn btn--ghost btn--sm"
                                                            disabled={busy}
                                                            onClick={() =>
                                                                run(
                                                                    () => bookingAdminApi.updateRoom(room.id, { ...room, isActive: !room.isActive }),
                                                                    room.isActive ? `«${room.title}» выключен: в новые смены его не поставить.` : `«${room.title}» снова доступен.`,
                                                                )
                                                            }
                                                        >
                                                            {room.isActive ? 'Выключить' : 'Включить'}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="btn btn--danger btn--sm"
                                                            disabled={busy}
                                                            onClick={() =>
                                                                window.confirm(`Удалить «${room.title}»?`) &&
                                                                run(() => bookingAdminApi.deleteRoom(room.id), `«${room.title}» удалён.`)
                                                            }
                                                        >
                                                            Удалить
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    );
                })
            )}
        </>
    );
};
