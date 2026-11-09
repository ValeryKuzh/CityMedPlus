import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { addDays, clinicToday, datePart, formatDayMonth, startOfWeek, useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { bookingAdminApi, ShiftDialog, ShiftScheduleDialog, useDoctorNames, useDoctorRooms, type IShift } from '@/admin/features/manage-booking';
import { getApiErrorMessage } from '@/admin/shared/lib';
import { PageHeader } from '@/admin/shared/ui/page-header';
import { ScheduleByDoctors } from './ScheduleByDoctors';
import { ScheduleByRooms } from './ScheduleByRooms';
import type { ScheduleTarget } from './schedule-target';
import { SCHEDULE_VIEWS, type ScheduleView } from './schedule-view';
import styles from './SchedulePage.module.css';

type DialogState = ({ shift: IShift | null; date: string } & ScheduleTarget) | null;

/** Расписание на неделю: смены по специалистам или по кабинетам, вид переключается кнопкой. */
export const SchedulePage: React.FC = () => {
    const [params, setParams] = useSearchParams();
    const today = clinicToday();
    const weekStart = startOfWeek(params.get('week') ?? today);
    const weekEnd = addDays(weekStart, 6);
    const days = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
    const view: ScheduleView = params.get('view') === 'rooms' ? 'rooms' : 'doctors';

    const [doctorFilter, setDoctorFilter] = useState('');
    const [dialog, setDialog] = useState<DialogState>(null);
    const [viewed, setViewed] = useState<IShift | null>(null);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [version, setVersion] = useState(0);

    const doctors = useDoctorNames();
    const doctorRooms = useDoctorRooms(version);
    const rooms = useAsyncData(`admin-rooms:${version}`, () => bookingAdminApi.getRooms());
    const shifts = useAsyncData(`admin-shifts:${weekStart}:${version}`, () => bookingAdminApi.getShifts(weekStart, weekEnd));

    const reload = () => setVersion((value) => value + 1);

    const updateParams = (next: { week?: string; view?: ScheduleView }) => {
        const updated = new URLSearchParams(params);
        if (next.week !== undefined) {
            if (next.week === startOfWeek(today)) updated.delete('week');
            else updated.set('week', next.week);
        }
        if (next.view !== undefined) {
            if (next.view === 'doctors') updated.delete('view');
            else updated.set('view', next.view);
        }
        setParams(updated, { replace: true });
    };
    const goToWeek = (date: string) => updateParams({ week: date });

    const visibleShifts = useMemo(() => (shifts.data ?? []).filter((shift) => !doctorFilter || String(shift.doctorId) === doctorFilter), [shifts.data, doctorFilter]);
    const appointmentsTotal = visibleShifts.reduce((sum, shift) => sum + shift.appointmentsCount, 0);

    // Строки «по специалистам»: активные и те, у кого на этой неделе есть смены
    const doctorRows = useMemo(() => {
        const withShifts = new Set((shifts.data ?? []).map((shift) => shift.doctorId));
        return doctors.list
            .filter((doctor) => (doctor.isActive || withShifts.has(doctor.id)) && (!doctorFilter || String(doctor.id) === doctorFilter))
            .sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    }, [doctors.list, shifts.data, doctorFilter]);

    // Строки «по кабинетам»: работающие и те, где на этой неделе есть смены
    const roomRows = useMemo(() => {
        const used = new Set((shifts.data ?? []).map((shift) => shift.roomId));
        return (rooms.data ?? []).filter((room) => room.isActive || used.has(room.id));
    }, [rooms.data, shifts.data]);

    const seated = useMemo(() => {
        const map = new Map<number, number[]>();
        doctorRooms.byDoctor.forEach((assignment) => {
            if (doctors.names.has(assignment.doctorId)) map.set(assignment.roomId, [...(map.get(assignment.roomId) ?? []), assignment.doctorId]);
        });
        return map;
    }, [doctorRooms.byDoctor, doctors.names]);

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
    const rowCount = view === 'doctors' ? doctorRows.length : roomRows.length;

    return (
        <>
            <PageHeader
                title="Расписание"
                description="Смены на неделю."
                actions={
                    <button type="button" className="btn btn--accent" onClick={() => setDialog({ shift: null, date: days.find((day) => day >= today) ?? weekStart })}>
                        <Icon name="plus" strokeWidth={2.2} />
                        Смена
                    </button>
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

                <div className={styles.segmented} role="group" aria-label="Вид расписания">
                    {SCHEDULE_VIEWS.map((item) => (
                        <button
                            key={item.value}
                            type="button"
                            className={`${styles.segment} ${view === item.value ? styles.segmentOn : ''}`}
                            aria-pressed={view === item.value}
                            onClick={() => updateParams({ view: item.value })}
                        >
                            {item.label}
                        </button>
                    ))}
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

            {shifts.data && (
                <p className={styles.summary}>
                    Смен: {visibleShifts.length} · записей: {appointmentsTotal}
                </p>
            )}

            {loadError ? (
                <div className={styles.state}>
                    <p>{getApiErrorMessage(loadError, 'Не удалось загрузить расписание.')}</p>
                    <button type="button" className="btn btn--primary btn--sm" onClick={reload}>
                        Повторить
                    </button>
                </div>
            ) : !rooms.data || !shifts.data || doctors.isLoading ? (
                <div className={styles.state}>Загружаем расписание…</div>
            ) : rooms.data.length === 0 ? (
                <div className={styles.state}>
                    <p>Сначала добавьте кабинеты: смена всегда привязана к кабинету.</p>
                    <Link to="/rooms" className="btn btn--accent btn--sm">
                        Перейти к кабинетам
                    </Link>
                </div>
            ) : rowCount === 0 ? (
                <div className={styles.state}>Нечего показывать.</div>
            ) : (
                <div className={`${styles.gridWrap} ${shifts.isLoading ? styles.stale : ''}`}>
                    {view === 'doctors' ? (
                        <ScheduleByDoctors
                            days={days}
                            today={today}
                            shifts={visibleShifts}
                            doctors={doctorRows}
                            assignments={doctorRooms.byDoctor}
                            onOpen={setViewed}
                            onAdd={(date, target) => setDialog({ shift: null, date, ...target })}
                        />
                    ) : (
                        <ScheduleByRooms
                            days={days}
                            today={today}
                            shifts={visibleShifts}
                            rooms={roomRows}
                            doctorNames={doctors.names}
                            seated={seated}
                            onOpen={setViewed}
                            onAdd={(date, target) => setDialog({ shift: null, date, ...target })}
                        />
                    )}
                </div>
            )}

            {viewed && (
                <ShiftScheduleDialog
                    shift={viewed}
                    doctorName={doctors.names.get(viewed.doctorId) ?? `Специалист #${viewed.doctorId}`}
                    onEditShift={() => {
                        setDialog({ shift: viewed, date: datePart(viewed.startAt) });
                        setViewed(null);
                    }}
                    onChanged={reload}
                    onClose={() => setViewed(null)}
                />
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
