/** Что в Booking API привязано к специалисту. */
export interface IDoctorReferences {
    shifts: number;
    futureShifts: number;
    activeFutureAppointments: number;
    openRequests: number;
    roomTitle: string | null;
}
