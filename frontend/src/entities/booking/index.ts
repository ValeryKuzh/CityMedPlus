export { bookingApi } from './api/booking.api';
export type { ISlotsFilter } from './api/booking.api';
export type { ISlot } from './model/slot';
export type { IBookingRequest } from './model/booking-request';
export type { IBookingConfirmation } from './model/booking-confirmation';
export type { IWaitlistRequest } from './model/waitlist-request';
export { normalizePhone } from './lib/normalize-phone';
export { getLocationTitle } from './lib/get-location-title';
export { getBookingError, type IBookingError } from './lib/get-booking-error';
