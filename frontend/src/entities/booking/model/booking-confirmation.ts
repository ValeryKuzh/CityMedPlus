/** BookingConfirmationResponse из Booking API — ответ после записи. */
export interface IBookingConfirmation {
    id: number;
    serviceTitle: string;
    doctorName: string;
    startAt: string;
    endAt: string;
    roomTitle: string;
    locationId: string;
}
