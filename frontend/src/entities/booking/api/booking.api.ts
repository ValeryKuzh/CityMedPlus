import axios from 'axios';
import { ENV } from '@/shared/config';
import { addDays, startOfWeek } from '@/shared/lib';
import type { IAppointmentRequest } from '../model/appointment-request';
import type { IDayAvailability } from '../model/day-availability';
import type { DayLoad } from '../model/day-load';

const client = axios.create({ baseURL: ENV.BOOKING_URL, timeout: ENV.TIMEOUT });

const delay = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

const MOCK_LOADS: DayLoad[] = ['Free', 'Few', 'Busy'];

function mockAvailability(doctorId: number, from: string, to: string): IDayAvailability[] {
    const days: IDayAvailability[] = [];
    for (let date = from; date <= to; date = addDays(date, 1)) {
        const isWeekend = date >= addDays(startOfWeek(date), 5);
        const load = isWeekend ? 'None' : MOCK_LOADS[(Number(date.slice(8, 10)) + doctorId) % MOCK_LOADS.length];
        days.push({ date, load });
    }
    return days;
}

/** Запись с сайта: пациент оставляет заявку, администратор перезванивает и согласует время. */
export const bookingApi = {
    async submitRequest(request: IAppointmentRequest): Promise<void> {
        if (ENV.USE_MOCKS) {
            await delay(400);
            return;
        }
        await client.post('/waitlist', request);
    },

    /** Примерная загрузка врача по дням: одна запись на день окна. */
    async getAvailability(doctorId: number, from: string, to: string): Promise<IDayAvailability[]> {
        if (ENV.USE_MOCKS) {
            await delay(300);
            return mockAvailability(doctorId, from, to);
        }
        const { data } = await client.get<IDayAvailability[]>('/availability', { params: { doctorId, from, to } });
        return data;
    },
};
