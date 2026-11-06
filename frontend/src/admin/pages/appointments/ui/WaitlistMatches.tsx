import React, { useState } from 'react';
import { datePart, formatDayMonth, timePart } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { bookingAdminApi, formatPhone, shortName, type IWaitlistEntry } from '@/admin/features/manage-booking';
import { getApiErrorMessage } from '@/admin/shared/lib';
import styles from './AppointmentsPage.module.css';

interface IWaitlistMatchesProps {
    entries: IWaitlistEntry[];
    onBooked: (text: string) => void;
    onClose: () => void;
}

/** После отмены: кому из листа ожидания подходит освободившееся время — позвонить и записать в один клик. */
export const WaitlistMatches: React.FC<IWaitlistMatchesProps> = ({ entries, onBooked, onClose }) => {
    const [busyId, setBusyId] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);

    const book = async (entry: IWaitlistEntry, index: number) => {
        const slot = entry.matches[index];
        setBusyId(entry.id);
        setError(null);
        try {
            await bookingAdminApi.bookFromWaitlist(entry.id, slot.doctorId, slot.startAt);
            onBooked(`${entry.patientName} записан(а) из листа ожидания на ${formatDayMonth(datePart(slot.startAt))}, ${timePart(slot.startAt)}.`);
        } catch (caught) {
            setError(getApiErrorMessage(caught, 'Не удалось записать.'));
        } finally {
            setBusyId(null);
        }
    };

    return (
        <section className={styles.matches} aria-live="polite">
            <header className={styles.matchesHead}>
                <Icon name="clock" size={20} />
                <strong>Освободившееся время подходит людям из листа ожидания</strong>
                <button type="button" className={styles.messageClose} onClick={onClose} aria-label="Закрыть">
                    <Icon name="close" size={16} strokeWidth={2.2} />
                </button>
            </header>
            <p className={styles.muted}>Позвоните им по очереди — первым встал в лист тот, кто выше.</p>
            {error && <p className={styles.error}>{error}</p>}
            <ul className={styles.matchList}>
                {entries.map((entry) => (
                    <li key={entry.id} className={styles.matchRow}>
                        <div>
                            <strong>{entry.patientName}</strong>
                            <a href={`tel:${entry.patientPhone}`} className={styles.phone}>
                                {formatPhone(entry.patientPhone)}
                            </a>
                            <span className={styles.muted}>{entry.serviceTitle}</span>
                        </div>
                        <div className={styles.matchSlots}>
                            {entry.matches.map((slot, index) => (
                                <button
                                    key={`${slot.doctorId}:${slot.startAt}`}
                                    type="button"
                                    className="btn btn--primary btn--sm"
                                    disabled={busyId === entry.id}
                                    onClick={() => book(entry, index)}
                                    title={`Записать к ${slot.doctorName}`}
                                >
                                    {timePart(slot.startAt)} · {shortName(slot.doctorName)}
                                </button>
                            ))}
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
};
