export interface IAnalyticsRequests {
    received: number;
    waitingCallback: number;
    inReserve: number;
    booked: number;
    closed: number;
    /** Сколько часов ждёт самая старая заявка без звонка */
    oldestWaitingHours: number | null;
}
