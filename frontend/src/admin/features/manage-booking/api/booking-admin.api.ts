import { ENV } from '@/shared/config';
import { createAuthorizedClient } from '@/admin/entities/session';
import type { IAdminAppointmentRequest } from '../model/admin-appointment-request';
import type { IAppointment } from '../model/appointment';
import type { AppointmentStatus } from '../model/appointment-status';
import type { ICancelResult } from '../model/cancel-result';
import type { ICopyWeekResult } from '../model/copy-week-result';
import type { IDoctorRoom } from '../model/doctor-room';
import type { IDoctorRoomChange } from '../model/doctor-room-change';
import type { IRoom } from '../model/room';
import type { IRoomRequest } from '../model/room-request';
import type { IShift } from '../model/shift';
import type { IShiftRequest } from '../model/shift-request';
import type { IWaitlistEntry } from '../model/waitlist-entry';
import type { WaitlistStatus } from '../model/waitlist-status';

const client = createAuthorizedClient(ENV.BOOKING_URL);

export interface IAppointmentsFilter {
    from?: string;
    to?: string;
    status?: AppointmentStatus;
    doctorId?: number;
    phone?: string;
}

/** Booking API под авторизацией менеджера/администратора: кабинеты, расписание, записи, лист ожидания. */
export const bookingAdminApi = {
    // ---------- Кабинеты
    async getRooms(includeInactive = true): Promise<IRoom[]> {
        const response = await client.get<IRoom[]>('/rooms', { params: { includeInactive } });
        return response.data;
    },

    async createRoom(request: IRoomRequest): Promise<IRoom> {
        const response = await client.post<IRoom>('/rooms', request);
        return response.data;
    },

    async updateRoom(id: number, request: IRoomRequest): Promise<IRoom> {
        const response = await client.put<IRoom>(`/rooms/${id}`, request);
        return response.data;
    },

    async deleteRoom(id: number): Promise<void> {
        await client.delete(`/rooms/${id}`);
    },

    // ---------- Закреплённые кабинеты специалистов
    async getDoctorRooms(): Promise<IDoctorRoom[]> {
        const response = await client.get<IDoctorRoom[]>('/rooms/assignments');
        return response.data;
    },

    /** moveFutureShifts — перенести в новый кабинет и будущие смены специалиста. */
    async setDoctorRoom(doctorId: number, roomId: number, moveFutureShifts: boolean): Promise<IDoctorRoomChange> {
        const response = await client.put<IDoctorRoomChange>(`/rooms/assignments/${doctorId}`, { roomId, moveFutureShifts });
        return response.data;
    },

    async removeDoctorRoom(doctorId: number): Promise<void> {
        await client.delete(`/rooms/assignments/${doctorId}`);
    },

    // ---------- Смены
    async getShifts(from: string, to: string, doctorId?: number): Promise<IShift[]> {
        const response = await client.get<IShift[]>('/shifts', { params: { from, to, doctorId } });
        return response.data;
    },

    async createShift(request: IShiftRequest): Promise<IShift[]> {
        const response = await client.post<IShift[]>('/shifts', request);
        return response.data;
    },

    async updateShift(id: number, request: IShiftRequest): Promise<IShift> {
        const response = await client.put<IShift>(`/shifts/${id}`, request);
        return response.data;
    },

    async deleteShift(id: number): Promise<void> {
        await client.delete(`/shifts/${id}`);
    },

    async copyWeek(sourceWeekStart: string, targetWeekStart: string): Promise<ICopyWeekResult> {
        const response = await client.post<ICopyWeekResult>('/shifts/copy-week', { sourceWeekStart, targetWeekStart });
        return response.data;
    },

    // ---------- Записи
    async getAppointments(filter: IAppointmentsFilter): Promise<IAppointment[]> {
        const response = await client.get<IAppointment[]>('/appointments', { params: filter });
        return response.data;
    },

    async createAppointment(request: IAdminAppointmentRequest): Promise<IAppointment> {
        const response = await client.post<IAppointment>('/appointments/manual', request);
        return response.data;
    },

    async confirmAppointment(id: number): Promise<IAppointment> {
        const response = await client.post<IAppointment>(`/appointments/${id}/confirm`);
        return response.data;
    },

    async cancelAppointment(id: number, reason: string | null): Promise<ICancelResult> {
        const response = await client.post<ICancelResult>(`/appointments/${id}/cancel`, { reason });
        return response.data;
    },

    // ---------- Лист ожидания
    async getWaitlist(status: WaitlistStatus): Promise<IWaitlistEntry[]> {
        const response = await client.get<IWaitlistEntry[]>('/waitlist', { params: { status } });
        return response.data;
    },

    async bookFromWaitlist(id: number, doctorId: number, startAt: string): Promise<IAppointment> {
        const response = await client.post<IAppointment>(`/waitlist/${id}/book`, { doctorId, startAt });
        return response.data;
    },

    async setWaitlistStatus(id: number, status: WaitlistStatus): Promise<void> {
        await client.put(`/waitlist/${id}/status`, { status });
    },
};
