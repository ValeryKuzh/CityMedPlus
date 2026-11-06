import axios from 'axios';
import { ENV } from '@/shared/config';
import type { IBookingConfirmation } from '../model/booking-confirmation';
import type { IBookingRequest } from '../model/booking-request';
import type { ISlot } from '../model/slot';
import type { IWaitlistRequest } from '../model/waitlist-request';
import { mockSlots } from './booking.mocks';

const client = axios.create({ baseURL: ENV.BOOKING_URL, timeout: ENV.TIMEOUT });

const delay = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

export interface ISlotsFilter {
    serviceId: number;
    doctorId?: number;
    /** «2026-11-09» */
    from?: string;
    to?: string;
}

/** Онлайн-запись: свободное время, запись, лист ожидания. */
export const bookingApi = {
    async getSlots(filter: ISlotsFilter): Promise<ISlot[]> {
        if (ENV.USE_MOCKS) {
            await delay(300);
            return mockSlots(filter.doctorId);
        }
        const response = await client.get<ISlot[]>('/slots', { params: filter });
        return response.data;
    },

    async book(request: IBookingRequest): Promise<IBookingConfirmation> {
        if (ENV.USE_MOCKS) {
            await delay(500);
            const slot = mockSlots(request.doctorId).find((item) => item.startAt === request.startAt);
            return {
                id: 1,
                serviceTitle: 'Консультация',
                doctorName: slot?.doctorName ?? '',
                startAt: request.startAt,
                endAt: slot?.endAt ?? request.startAt,
                roomTitle: slot?.roomTitle ?? '',
                locationId: slot?.locationId ?? '',
            };
        }
        const response = await client.post<IBookingConfirmation>('/appointments', request);
        return response.data;
    },

    async joinWaitlist(request: IWaitlistRequest): Promise<void> {
        if (ENV.USE_MOCKS) {
            await delay(400);
            return;
        }
        await client.post('/waitlist', request);
    },
};
