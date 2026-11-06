/** CopyWeekResponse из Booking API. */
export interface ICopyWeekResult {
    created: number;
    /** Пропущены: специалист или кабинет в это время уже заняты */
    skipped: number;
}
