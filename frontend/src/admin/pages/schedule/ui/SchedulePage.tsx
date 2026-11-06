import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { addDays, clinicToday, datePart, formatDayMonth, formatWeekdayShort, minutesOfDay, startOfWeek, timePart, useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { bookingAdminApi, locationTitle, ShiftDialog, shortName, useDoctorNames, useDoctorRooms, type IShift } from '@/admin/features/manage-booking';
import { getApiErrorMessage } from '@/admin/shared/lib';
import { PageHeader } from '@/admin/shared/ui/page-header';
import styles from './SchedulePage.module.css';

type DialogState = { shift: IShift | null; date: string; roomId?: number; doctorId?: number } | null;

const shiftMinutes = (shift: IShift) => minutesOfDay(shift.endAt) - minutesOfDay(shift.startAt);

/** Расписание на неделю: кабинеты × дни. Видно, где пусто, кто где работает и насколько заполнены смены. */
export const SchedulePage: React.FC = () => {
    const [params, setParams] = useSearchParams();
    const today = clinicToday();
    const weekStart = startOfWeek(params.get('week') ?? today);
    const weekEnd = addDays(weekStart, 6);
    const days = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));

    const [doctorFilter, setDoctorFilter] = useState('');
    const [dialog, setDialog] = useState<DialogState>(null);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [version, setVersion] = useState(0);

    const doctors = useDoctorNames();
    const doctorRooms = useDoctorRooms(version);
    const rooms = useAsyncData(`admin-rooms:${version}`, () => bookingAdminApi.getRooms());
    const shifts = useAsyncData(`admin-shifts:${weekStart}:${version}`, () => bookingAdminApi.getShifts(weekStart, weekEnd));

    const reload = () => setVersion((value) => value + 1);
    const goToWeek = (date: string) => setParams(date === startOfWeek(today) ? {} : { week: date }, { replace: true });

    // Кабинеты: включённые и те, где на этой неделе есть смены
    const visibleRooms = useMemo(() => {
        const used = new Set((shifts.data ?? []).map((shift) => shift.roomId));
        return (rooms.data ?? []).filter((room) => room.isActive || used.has(room.id));
    }, [rooms.data, shifts.data]);
    const locations = [...new Set(visibleRooms.map((room) => room.locationId))];

    // Кто закреплён за кабинетом — подпись в строке кабинета и специалист по умолчанию для новой смены
    const roomDoctors = useMemo(() => {
        const map = new Map<number, number[]>();
        doctorRooms.byDoctor.forEach((assignment) => {
            if (!doctors.names.has(assignment.doctorId)) return;
            map.set(assignment.roomId, [...(map.get(assignment.roomId) ?? []), assignment.doctorId]);
        });
        return map;
    }, [doctorRooms.byDoctor, doctors.names]);

    const filtered = (shifts.data ?? []).filter((shift) => !doctorFilter || String(shift.doctorId) === doctorFilter);
    const totals = filtered.reduce(
        (sum, shift) => ({ planned: sum.planned + shiftMinutes(shift), booked: sum.booked + shift.bookedMinutes }),
        { planned: 0, booked: 0 },
    );
    const loadPercent = totals.planned ? Math.round((totals.booked / totals.planned) * 100) : 0;

    const copyToNextWeek = async () => {
        const target = addDays(weekStart, 7);
        if (!window.confirm(`Скопировать смены этой недели на неделю с ${formatDayMonth(target)}? Занятое время пропустим.`)) return;
        try {
            const result = await bookingAdminApi.copyWeek(weekStart, target);
            setMessage({
                type: 'success',
                text: `Скопировано смен: ${result.created}${result.skipped ? `, пропущено (время занято): ${result.skipped}` : ''}.`,
            });
            goToWeek(target);
            reload();
        } catch (error) {
            setMessage({ type: 'error', text: getApiErrorMessage(error) });
        }
    };

    const loadError = rooms.error ?? shifts.error ?? doctors.error;

    return (
        <>
            <PageHeader
                title="Расписание"
                description="Смены специалистов по кабинетам. Онлайн-запись открыта только на время смен — без смены специалиста на сайте не видно."
                actions={
                    <>
                        <Link to="/schedule/rooms" className="btn btn--ghost btn--sm">
                            Кабинеты
                        </Link>
                        <button type="button" className="btn btn--accent" onClick={() => setDialog({ shift: null, date: days.find((day) => day >= today) ?? weekStart })}>
                            <Icon name="plus" strokeWidth={2.2} />
                            Смена
                        </button>
                    </>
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

            <div className={styles.toolbar}>
                <div className={styles.week}>
                    <button type="button" className={styles.navButton} onClick={() => goToWeek(addDays(weekStart, -7))} aria-label="Предыдущая неделя">
                        <Icon name="arrowLeft" size={18} strokeWidth={2.2} />
                    </button>
                    <strong className={styles.weekLabel}>
                        {formatDayMonth(weekStart)} — {formatDayMonth(weekEnd)}
                    </strong>
                    <button type="button" className={styles.navButton} onClick={() => goToWeek(addDays(weekStart, 7))} aria-label="Следующая неделя">
                        <Icon name="arrowRight" size={18} strokeWidth={2.2} />
                    </button>
                    {weekStart !== startOfWeek(today) && (
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => goToWeek(startOfWeek(today))}>
                            Эта неделя
                        </button>
                    )}
                </div>

                <select className={`admin-input ${styles.filter}`} value={doctorFilter} onChange={(e) => setDoctorFilter(e.target.value)} aria-label="Специалист">
                    <option value="">Все специалисты</option>
                    {doctors.list
                        .filter((doctor) => doctor.isActive)
                        .map((doctor) => (
                            <option key={doctor.id} value={doctor.id}>
                                {doctor.name}
                            </option>
                        ))}
                </select>

                <button type="button" className="btn btn--ghost btn--sm" onClick={copyToNextWeek} disabled={!shifts.data?.length}>
                    Скопировать на следующую неделю
                </button>
            </div>

            <div className={styles.stats}>
                <div>
                    <span className={styles.statValue}>{Math.round(totals.planned / 60)} ч</span>
                    <span className={styles.statLabel}>в сменах</span>
                </div>
                <div>
                    <span className={styles.statValue}>{Math.round(totals.booked / 60)} ч</span>
                    <span className={styles.statLabel}>занято записями</span>
                </div>
                <div className={styles.statLoad}>
                    <span className={styles.statValue}>{loadPercent}%</span>
                    <span className={styles.statLabel}>загрузка недели</span>
                    <span className={styles.loadBar}>
                        <span style={{ width: `${loadPercent}%` }} />
                    </span>
                </div>
            </div>

            {loadError ? (
                <div className={styles.state}>
                    <p>{getApiErrorMessage(loadError, 'Не удалось загрузить расписание.')}</p>
                    <button type="button" className="btn btn--primary btn--sm" onClick={reload}>
                        Повторить
                    </button>
                </div>
            ) : !rooms.data || !shifts.data ? (
                <div className={styles.state}>Загружаем расписание…</div>
            ) : visibleRooms.length === 0 ? (
                <div className={styles.state}>
                    <p>Сначала добавьте кабинеты — смена всегда привязана к кабинету.</p>
                    <Link to="/schedule/rooms" className="btn btn--accent btn--sm">
                        Добавить кабинеты
                    </Link>
                </div>
            ) : (
                <div className={`${styles.gridWrap} ${shifts.isLoading ? styles.stale : ''}`}>
                    <div className={styles.grid}>
                        <div className={styles.corner} />
                        {days.map((day) => (
                            <div key={day} className={`${styles.dayHead} ${day === today ? styles.dayToday : ''} ${day < today ? styles.dayPast : ''}`}>
                                <span>{formatWeekdayShort(day)}</span>
                                <strong>{formatDayMonth(day)}</strong>
                            </div>
                        ))}

                        {locations.map((locationId) => (
                            <React.Fragment key={locationId}>
                                <div className={styles.locationRow}>{locationTitle(locationId)}</div>
                                {visibleRooms
                                    .filter((room) => room.locationId === locationId)
                                    .map((room) => (
                                        <React.Fragment key={room.id}>
                                            <div className={`${styles.roomHead} ${room.isActive ? '' : styles.roomOff}`}>
                                                <span>{room.title}</span>
                                                {(roomDoctors.get(room.id) ?? []).map((doctorId) => (
                                                    <span key={doctorId} className={styles.roomDoctor}>
                                                        {shortName(doctors.names.get(doctorId) ?? '')}
                                                    </span>
                                                ))}
                                            </div>
                                            {days.map((day) => {
                                                const cellShifts = (shifts.data ?? []).filter((shift) => shift.roomId === room.id && datePart(shift.startAt) === day);
                                                const canAdd = day >= today && room.isActive;
                                                return (
                                                    <div key={day} className={`${styles.cell} ${day < today ? styles.cellPast : ''}`}>
                                                        {cellShifts.map((shift) => {
                                                            const load = Math.min(100, Math.round((shift.bookedMinutes / shiftMinutes(shift)) * 100));
                                                            const dimmed = doctorFilter && String(shift.doctorId) !== doctorFilter;
                                                            return (
                                                                <button
                                                                    key={shift.id}
                                                                    type="button"
                                                                    className={`${styles.shift} ${dimmed ? styles.shiftDim : ''}`}
                                                                    onClick={() => setDialog({ shift, date: day })}
                                                                    title={`${doctors.names.get(shift.doctorId) ?? ''}: занято ${shift.bookedMinutes} из ${shiftMinutes(shift)} мин`}
                                                                >
                                                                    <span className={styles.shiftTime}>
                                                                        {timePart(shift.startAt)}–{timePart(shift.endAt)}
                                                                    </span>
                                                                    <span className={styles.shiftDoctor}>{shortName(doctors.names.get(shift.doctorId) ?? `#${shift.doctorId}`)}</span>
                                                                    <span className={styles.shiftLoad}>
                                                                        <span className={styles.loadBar}>
                                                                            <span style={{ width: `${load}%` }} />
                                                                        </span>
                                                                        {shift.appointmentsCount > 0 ? `${shift.appointmentsCount} зап.` : 'свободно'}
                                                                    </span>
                                                                </button>
                                                            );
                                                        })}
                                                        {canAdd && (
                                                            <button
                                                                type="button"
                                                                className={styles.add}
                                                                onClick={() => {
                                                                    // Один закреплённый специалист — подставляем его сразу
                                                                    const assigned = roomDoctors.get(room.id) ?? [];
                                                                    setDialog({ shift: null, date: day, roomId: room.id, doctorId: assigned.length === 1 ? assigned[0] : undefined });
                                                                }}
                                                                aria-label={`Смена: ${room.title}, ${formatDayMonth(day)}`}
                                                            >
                                                                <Icon name="plus" size={16} strokeWidth={2.4} />
                                                            </button>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </React.Fragment>
                                    ))}
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            )}

            {dialog && rooms.data && (
                <ShiftDialog
                    shift={dialog.shift}
                    defaults={{ date: dialog.date, roomId: dialog.roomId, doctorId: doctorFilter ? Number(doctorFilter) : dialog.doctorId }}
                    doctors={doctors.list}
                    rooms={rooms.data}
                    assignments={doctorRooms.byDoctor}
                    onClose={() => setDialog(null)}
                    onSaved={(text) => {
                        setDialog(null);
                        setMessage({ type: 'success', text });
                        reload();
                    }}
                />
            )}
        </>
    );
};
