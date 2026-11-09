import type { IAnalyticsAppointments } from './analytics-appointments';
import type { IAnalyticsDay } from './analytics-day';
import type { IAnalyticsDoctor } from './analytics-doctor';
import type { IAnalyticsLoad } from './analytics-load';
import type { IAnalyticsRequests } from './analytics-requests';
import type { IAnalyticsService } from './analytics-service';

/** Сводка Booking API за период: заявки, записи, загрузка врачей. */
export interface IAnalyticsOverview {
    from: string;
    to: string;
    requests: IAnalyticsRequests;
    appointments: IAnalyticsAppointments;
    load: IAnalyticsLoad;
    byDay: IAnalyticsDay[];
    byDoctor: IAnalyticsDoctor[];
    topServices: IAnalyticsService[];
}
