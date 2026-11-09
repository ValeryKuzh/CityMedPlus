import React, { useMemo, useState } from 'react';
import { pluralize } from '@/shared/lib';
import type { IAnalyticsDoctor } from '@/admin/features/manage-booking';
import { formatMinutes } from '../lib/format-minutes';
import styles from './DashboardPage.module.css';

const COLLAPSED_COUNT = 10;

const loadOf = (doctor: IAnalyticsDoctor) => (doctor.shiftMinutes > 0 ? doctor.bookedMinutes / doctor.shiftMinutes : -1);

/** Загрузка врачей: сколько минут смен занято записями, самые загруженные сверху. */
export const DoctorLoad: React.FC<{ doctors: IAnalyticsDoctor[] }> = ({ doctors }) => {
    const [expanded, setExpanded] = useState(false);
    const sorted = useMemo(() => [...doctors].sort((a, b) => loadOf(b) - loadOf(a) || b.appointments - a.appointments), [doctors]);
    const shown = expanded ? sorted : sorted.slice(0, COLLAPSED_COUNT);

    return (
        <section className={styles.card} aria-labelledby="doctors-title">
            <h2 id="doctors-title" className={styles.cardTitle}>
                Загрузка врачей
            </h2>
            {sorted.length === 0 ? (
                <p className={styles.empty}>В этот период у врачей не было смен и записей.</p>
            ) : (
                <>
                    <ul className={styles.doctors}>
                        {shown.map((doctor) => {
                            const percent = doctor.shiftMinutes > 0 ? Math.round((doctor.bookedMinutes / doctor.shiftMinutes) * 100) : null;
                            return (
                                <li key={doctor.doctorId} className={styles.doctor}>
                                    <span className={styles.doctorName}>{doctor.doctorName}</span>
                                    <span className={styles.doctorMeta}>
                                        {doctor.appointments} {pluralize(doctor.appointments, ['запись', 'записи', 'записей'])}
                                        {doctor.shiftMinutes > 0 && `, занято ${formatMinutes(doctor.bookedMinutes)} из ${formatMinutes(doctor.shiftMinutes)}`}
                                    </span>
                                    {percent === null ? (
                                        <span className={styles.doctorNoShifts}>Нет смен</span>
                                    ) : (
                                        <span className={styles.doctorLoad}>
                                            <span className={styles.meter} role="img" aria-label={`Загрузка ${percent}%`}>
                                                <span className={styles.meterFill} style={{ width: `${Math.min(100, percent)}%` }} />
                                            </span>
                                            <span className={styles.doctorPercent}>{percent}%</span>
                                        </span>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                    {sorted.length > COLLAPSED_COUNT && (
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setExpanded((value) => !value)}>
                            {expanded ? 'Свернуть' : `Показать всех (${sorted.length})`}
                        </button>
                    )}
                </>
            )}
        </section>
    );
};
