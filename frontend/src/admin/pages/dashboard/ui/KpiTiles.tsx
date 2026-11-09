import React from 'react';
import type { IAnalyticsOverview } from '@/admin/features/manage-booking';
import { OLD_REQUEST_HOURS } from '../lib/build-attention';
import { formatMinutes } from '../lib/format-minutes';
import { KpiTile } from './KpiTile';
import styles from './DashboardPage.module.css';

export const KpiTiles: React.FC<{ overview: IAnalyticsOverview }> = ({ overview }) => {
    const { requests, appointments, load } = overview;
    const oldWaiting = requests.oldestWaitingHours !== null && requests.oldestWaitingHours >= OLD_REQUEST_HOURS;
    const percent = Math.round(load.percent);

    let waitingHint = 'Перезванивать некому';
    if (requests.waitingCallback > 0) {
        waitingHint = oldWaiting ? `самой старой ${requests.oldestWaitingHours} ч` : 'Нужно перезвонить';
    }

    return (
        <div className={styles.tiles}>
            <KpiTile to="/waitlist" label="Ждут звонка" value={String(requests.waitingCallback)} hint={waitingHint} urgent={oldWaiting} />
            <KpiTile
                to="/waitlist"
                label="Заявок за период"
                value={String(requests.received)}
                hint={`В брони ${requests.inReserve}, записано ${requests.booked}, закрыто ${requests.closed}`}
            />
            <KpiTile
                to="/appointments"
                label="Записей за период"
                value={String(appointments.total)}
                hint={`Подтверждено ${appointments.confirmed}, ждут ${appointments.pending}, отменено ${appointments.cancelled}`}
            />
            <KpiTile
                to="/schedule"
                label="Загрузка врачей"
                value={`${percent}%`}
                progress={percent}
                hint={load.shiftMinutes > 0 ? `Занято ${formatMinutes(load.bookedMinutes)} из ${formatMinutes(load.shiftMinutes)} смен` : 'В этот период не было смен'}
            />
        </div>
    );
};
