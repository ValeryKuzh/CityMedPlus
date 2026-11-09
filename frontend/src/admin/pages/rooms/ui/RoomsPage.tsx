import React, { useMemo, useState } from 'react';
import { useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { bookingAdminApi, useDoctorNames, useDoctorRooms, type IRoom } from '@/admin/features/manage-booking';
import { getApiErrorMessage } from '@/admin/shared/lib';
import { PageHeader } from '@/admin/shared/ui/page-header';
import { DoctorSeats } from './DoctorSeats';
import { RoomsList } from './RoomsList';
import styles from './RoomsPage.module.css';

type Message = { type: 'success' | 'error'; text: string };

/** Кабинеты: кто в каком сидит и список самих кабинетов. */
export const RoomsPage: React.FC = () => {
    const [version, setVersion] = useState(0);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<Message | null>(null);

    const rooms = useAsyncData(`admin-rooms-page:${version}`, () => bookingAdminApi.getRooms());
    const doctors = useDoctorNames();
    const doctorRooms = useDoctorRooms(version);

    const activeDoctors = useMemo(() => doctors.list.filter((doctor) => doctor.isActive), [doctors.list]);
    const seated = useMemo(() => {
        const map = new Map<number, number>();
        doctorRooms.byDoctor.forEach((assignment) => {
            if (doctors.names.has(assignment.doctorId)) map.set(assignment.roomId, (map.get(assignment.roomId) ?? 0) + 1);
        });
        return map;
    }, [doctorRooms.byDoctor, doctors.names]);

    const run = async (action: () => Promise<string | void>, fallback: string) => {
        setBusy(true);
        try {
            const text = await action();
            setMessage({ type: 'success', text: text || fallback });
            setVersion((value) => value + 1);
            return true;
        } catch (error) {
            setMessage({ type: 'error', text: getApiErrorMessage(error) });
            return false;
        } finally {
            setBusy(false);
        }
    };

    const seat = (doctorId: number, roomId: number | null) =>
        run(async () => {
            if (roomId === null) {
                await bookingAdminApi.removeDoctorRoom(doctorId);
                return 'Специалист откреплён от кабинета.';
            }
            const result = await bookingAdminApi.setDoctorRoom(doctorId, roomId, true);
            const moved = result.movedShifts > 0 ? ` Будущих смен перенесено: ${result.movedShifts}.` : '';
            const skipped = result.skippedDays.length > 0 ? ` Кабинет занят, смены остались на месте: ${result.skippedDays.join(', ')}.` : '';
            return `${doctors.names.get(doctorId) ?? 'Специалист'}: ${result.assignment.roomTitle}.${moved}${skipped}`;
        }, 'Сохранено.');

    const remove = (room: IRoom) => {
        if (!window.confirm(`Удалить «${room.title}»? Если кабинет уже был в расписании, лучше выключить его: удалить можно только тот, что нигде не использовался.`)) return;
        void run(async () => {
            await bookingAdminApi.deleteRoom(room.id);
            return `«${room.title}» удалён.`;
        }, 'Удалено.');
    };

    return (
        <>
            <PageHeader title="Кабинеты" description="Кто в каком кабинете сидит и какие кабинеты есть в клинике." />

            {message && (
                <div className={`${styles.message} ${message.type === 'error' ? styles.messageError : ''}`} role="status">
                    <Icon name={message.type === 'error' ? 'alert' : 'check'} size={18} strokeWidth={2.2} />
                    <span>{message.text}</span>
                    <button type="button" className={styles.messageClose} onClick={() => setMessage(null)} aria-label="Закрыть">
                        <Icon name="close" size={16} strokeWidth={2.2} />
                    </button>
                </div>
            )}

            {rooms.error || doctors.error ? (
                <div className={styles.state}>{getApiErrorMessage(rooms.error ?? doctors.error, 'Не удалось загрузить кабинеты.')}</div>
            ) : !rooms.data || doctors.isLoading ? (
                <div className={styles.state}>Загружаем…</div>
            ) : (
                <div className={styles.columns}>
                    <section className={styles.card}>
                        <h2 className={styles.cardTitle}>Кто где сидит</h2>
                        <p className={styles.hint}>Выбранный кабинет подставляется в новые смены. Будущие смены специалиста переносятся в него сами.</p>
                        <DoctorSeats doctors={activeDoctors} rooms={rooms.data} assignments={doctorRooms.byDoctor} disabled={busy} onChange={seat} />
                    </section>

                    <section className={styles.card}>
                        <h2 className={styles.cardTitle}>Кабинеты</h2>
                        <RoomsList
                            rooms={rooms.data}
                            seated={seated}
                            disabled={busy}
                            onAdd={(locationId, title) => run(async () => {
                                await bookingAdminApi.createRoom({ locationId, title, isActive: true });
                                return `Кабинет «${title}» добавлен.`;
                            }, 'Добавлено.')}
                            onRename={(room, title) => void run(async () => {
                                await bookingAdminApi.updateRoom(room.id, { ...room, title });
                                return 'Название сохранено.';
                            }, 'Сохранено.')}
                            onToggle={(room) => void run(async () => {
                                await bookingAdminApi.updateRoom(room.id, { ...room, isActive: !room.isActive });
                                return room.isActive ? `«${room.title}» выключен: в новые смены его не поставить.` : `«${room.title}» снова работает.`;
                            }, 'Сохранено.')}
                            onDelete={remove}
                        />
                    </section>
                </div>
            )}
        </>
    );
};
