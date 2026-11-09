import type { DayLoad } from './day-load';

export interface IDayAvailability {
    /** «2026-11-09» */
    date: string;
    load: DayLoad;
}
