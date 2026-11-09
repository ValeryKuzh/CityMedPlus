import React from 'react';
import { formatDayMonth } from '@/shared/lib';
import type { IAnalyticsDay } from '@/admin/features/manage-booking';
import { niceMax } from '../lib/nice-max';
import styles from './DashboardPage.module.css';

const MIN_COLUMN_WIDTH = 12;

const shortDate = (isoDate: string) => `${isoDate.slice(8, 10)}.${isoDate.slice(5, 7)}`;

const labelStep = (count: number) => (count <= 7 ? 1 : count <= 31 ? 5 : 10);

/** Заявки и записи по дням: пара столбиков на день, записи заштрихованы, чтобы не зависеть от цвета. */
export const ActivityChart: React.FC<{ days: IAnalyticsDay[] }> = ({ days }) => {
    const requestsTotal = days.reduce((sum, day) => sum + day.requests, 0);
    const appointmentsTotal = days.reduce((sum, day) => sum + day.appointments, 0);
    const top = niceMax(Math.max(1, ...days.map((day) => Math.max(day.requests, day.appointments))));
    const step = labelStep(days.length);
    const columns = { gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` };

    return (
        <section className={styles.card} aria-labelledby="chart-title">
            <div className={styles.cardHead}>
                <h2 id="chart-title" className={styles.cardTitle}>
                    Заявки и записи по дням
                </h2>
                <ul className={styles.legend}>
                    <li>
                        <span className={`${styles.swatch} ${styles.swatchRequests}`} aria-hidden="true" />
                        Заявки: {requestsTotal}
                    </li>
                    <li>
                        <span className={`${styles.swatch} ${styles.swatchAppointments}`} aria-hidden="true" />
                        Записи: {appointmentsTotal}
                    </li>
                </ul>
            </div>

            {requestsTotal + appointmentsTotal === 0 && <p className={styles.chartEmpty}>За этот период заявок и записей не было.</p>}

            <div className={styles.chart}>
                <div className={styles.yAxis} aria-hidden="true">
                    <span>{top}</span>
                    <span>0</span>
                </div>
                <div className={styles.gridWrap}>
                    <div className={styles.plot} style={{ minWidth: days.length * MIN_COLUMN_WIDTH }}>
                        <div className={styles.cols} style={columns} aria-hidden="true">
                            {days.map((day) => (
                                <div key={day.date} className={styles.col} title={`${formatDayMonth(day.date)}: заявок ${day.requests}, записей ${day.appointments}`}>
                                    <span className={`${styles.bar} ${styles.barRequests}`} style={{ height: `${(day.requests / top) * 100}%`, minHeight: day.requests > 0 ? 3 : 0 }} />
                                    <span
                                        className={`${styles.bar} ${styles.barAppointments}`}
                                        style={{ height: `${(day.appointments / top) * 100}%`, minHeight: day.appointments > 0 ? 3 : 0 }}
                                    />
                                </div>
                            ))}
                        </div>
                        <div className={styles.xLabels} style={columns} aria-hidden="true">
                            {days.map((day, index) => (
                                <span key={day.date}>{index % step === 0 ? shortDate(day.date) : ''}</span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <table className={styles.srOnly}>
                <caption>Заявки и записи по дням</caption>
                <thead>
                    <tr>
                        <th scope="col">Дата</th>
                        <th scope="col">Заявки</th>
                        <th scope="col">Записи</th>
                    </tr>
                </thead>
                <tbody>
                    {days.map((day) => (
                        <tr key={day.date}>
                            <th scope="row">{formatDayMonth(day.date)}</th>
                            <td>{day.requests}</td>
                            <td>{day.appointments}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </section>
    );
};
