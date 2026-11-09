import React from 'react';
import { pluralize, timePart } from '@/shared/lib';
import { shortName, ShiftTimeline, type IAppointment } from '@/admin/features/manage-booking';
import type { IAgendaCard } from '../model/agenda-card';
import styles from './AppointmentsPage.module.css';

interface IAgendaCardProps {
    card: IAgendaCard;
    busyId: number | null;
    onEdit: (appointment: IAppointment) => void;
    onCancel: (appointment: IAppointment) => void;
    onConfirm: (appointment: IAppointment) => void;
    onDelete: (appointment: IAppointment) => void;
}

/** Один специалист на день: часы смены, число записей и шкала приёма. */
export const AgendaCard: React.FC<IAgendaCardProps> = ({ card, busyId, onEdit, onCancel, onConfirm, onDelete }) => {
    const rows = card.shifts.flatMap((item) => item.rows);
    const count = rows.filter((row) => row.kind === 'appointment').length + card.outside.length;
    const free = rows.reduce((sum, row) => sum + (row.kind === 'free' ? row.minutes : 0), 0);
    const hours = card.shifts.map(({ shift }) => `${timePart(shift.startAt)}–${timePart(shift.endAt)}`).join(', ');
    const rooms = [...new Set(card.shifts.map(({ shift }) => shift.roomTitle))].join(', ');
    const actions = { busyId, onEdit, onCancel, onConfirm, onDelete };

    return (
        <section className={styles.card} aria-label={card.doctorName}>
            <header className={styles.cardHead}>
                <h2 className={styles.cardTitle}>{shortName(card.doctorName)}</h2>
                {(rooms || hours) && <p className={styles.cardMeta}>{[rooms, hours].filter(Boolean).join(' · ')}</p>}
                <p className={styles.cardStats}>
                    {count} {pluralize(count, ['запись', 'записи', 'записей'])}
                    {card.shifts.length > 0 && ` · свободно ${free} мин`}
                </p>
            </header>
            <div className={styles.cardBody}>
                {card.shifts.map(({ shift, rows: shiftRows }) => (
                    <ShiftTimeline key={shift.id} rows={shiftRows} ariaLabel={`Приём ${timePart(shift.startAt)}–${timePart(shift.endAt)}`} {...actions} />
                ))}
                {card.outside.length > 0 && (
                    <>
                        <h3 className={styles.group}>Вне смены</h3>
                        <ShiftTimeline rows={card.outside} ariaLabel="Вне смены" {...actions} />
                    </>
                )}
                {card.cancelled.length > 0 && (
                    <>
                        <h3 className={styles.group}>Отменённые</h3>
                        <ShiftTimeline rows={card.cancelled} ariaLabel="Отменённые" {...actions} />
                    </>
                )}
            </div>
        </section>
    );
};
