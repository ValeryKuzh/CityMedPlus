import React, { useMemo, useState } from 'react';
import { formatDayMonth, useAsyncData } from '@/shared/lib';
import { bookingAdminApi } from '@/admin/features/manage-booking';
import { getApiErrorMessage } from '@/admin/shared/lib';
import { PageHeader } from '@/admin/shared/ui/page-header';
import { StateBlock } from '@/admin/shared/ui/state-block';
import { buildAttention } from '../lib/build-attention';
import { getPeriod } from '../lib/get-period';
import { DEFAULT_PERIOD, type PeriodDays } from '../model/period-days';
import { ActivityChart } from './ActivityChart';
import { AttentionBlock } from './AttentionBlock';
import { DoctorLoad } from './DoctorLoad';
import { KpiTiles } from './KpiTiles';
import { PeriodSwitch } from './PeriodSwitch';
import { TopServices } from './TopServices';
import styles from './DashboardPage.module.css';

/** Главная админки: сводка по заявкам, записям и загрузке врачей за выбранный период. */
export const DashboardPage: React.FC = () => {
    const [days, setDays] = useState<PeriodDays>(DEFAULT_PERIOD);
    const overview = useAsyncData(`admin-dashboard:${days}`, () => {
        const { from, to } = getPeriod(days);
        return bookingAdminApi.getAnalyticsOverview(from, to);
    });
    const data = overview.data;
    const attention = useMemo(() => (data ? buildAttention(data) : []), [data]);

    return (
        <>
            <PageHeader
                title="Главная"
                description={data ? `С ${formatDayMonth(data.from)} по ${formatDayMonth(data.to)}` : 'Сводка по заявкам и записям.'}
                actions={<PeriodSwitch value={days} onChange={setDays} />}
            />

            {overview.error ? (
                <StateBlock onRetry={overview.retry}>
                    <p>{getApiErrorMessage(overview.error, 'Не удалось загрузить сводку.')}</p>
                </StateBlock>
            ) : !data ? (
                <StateBlock>Загружаем сводку…</StateBlock>
            ) : (
                <div className={`${styles.page} ${overview.isLoading ? styles.stale : ''}`} aria-busy={overview.isLoading}>
                    <KpiTiles overview={data} />
                    <div className={styles.split}>
                        <AttentionBlock items={attention} />
                        <ActivityChart days={data.byDay} />
                    </div>
                    <div className={styles.split2}>
                        <DoctorLoad doctors={data.byDoctor} />
                        <TopServices services={data.topServices} />
                    </div>
                </div>
            )}
        </>
    );
};
