import { ENV } from '@/shared/config';
import { createAuthorizedClient } from '@/admin/entities/session';
import type { IAdminAppointmentRequest } from '../model/admin-appointment-request';
import type { IAnalyticsOverview } from '../model/analytics-overview';
import type { IAppointment } from '../model/appointment';
import type { AppointmentStatus } from '../model/appointment-status';
import type { IAppointmentUpdateRequest } from '../model/appointment-update-request';
import type { ICancelResult } from '../model/cancel-result';
import type { ICopyWeekResult } from '../model/copy-week-result';
import type { IDoctorReferences } from '../model/doctor-references';
import type { IDoctorRoom } from '../model/doctor-room';
import type { IDoctorRoomChange } from '../model/doctor-room-change';
import type { IRoom } from '../model/room';
import type { IRoomRequest } from '../model/room-request';
import type { IServiceReferences } from '../model/service-references';
import type { IShift } from '../model/shift';
import type { IShiftRequest } from '../model/shift-request';
import type { ISlot } from '../model/slot';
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

export interface ISlotsFilter {
    serviceId: number;
    doctorId?: number;
    /** «2026-11-09» */
    from?: string;
    to?: string;
}

/** Booking API под авторизацией менеджера/администратора: кабинеты, расписание, записи, заявки пациентов. */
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

    async updateAppointment(id: number, request: IAppointmentUpdateRequest): Promise<IAppointment> {
        const response = await client.put<IAppointment>(`/appointments/${id}`, request);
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

    /** Удаляет только отменённую запись; иначе сервер ответит 409. */
    async deleteAppointment(id: number): Promise<void> {
        await client.delete(`/appointments/${id}`);
    },

    async cancelAppointment(id: number, reason: string | null): Promise<ICancelResult> {
        const response = await client.post<ICancelResult>(`/appointments/${id}/cancel`, { reason });
        return response.data;
    },

    // ---------- Свободное время
    async getSlots(filter: ISlotsFilter): Promise<ISlot[]> {
        const response = await client.get<ISlot[]>('/slots', { params: filter });
        return response.data;
    },

    // ---------- Заявки пациентов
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

    /** Удаляет только забронированную или закрытую заявку; иначе сервер ответит 409. */
    async deleteWaitlistEntry(id: number): Promise<void> {
        await client.delete(`/waitlist/${id}`);
    },

    // ---------- Аналитика
    async getAnalyticsOverview(from: string, to: string): Promise<IAnalyticsOverview> {
        const response = await client.get<IAnalyticsOverview>('/analytics/overview', { params: { from, to } });
        return response.data;
    },

    // ---------- Связи с другими сервисами
    async getDoctorReferences(doctorId: number): Promise<IDoctorReferences> {
        const response = await client.get<IDoctorReferences>(`/references/doctor/${doctorId}`);
        return response.data;
    },

    /** Убирает смены, кабинет и привязку заявок специалиста; с будущими записями сервер ответит 409. */
    async deleteDoctorReferences(doctorId: number): Promise<void> {
        await client.delete(`/references/doctor/${doctorId}`);
    },

    async getServiceReferences(serviceId: number): Promise<IServiceReferences> {
        const response = await client.get<IServiceReferences>(`/references/service/${serviceId}`);
        return response.data;
    },

    /** Удаляет открытые заявки услуги; с будущими записями сервер ответит 409. */
    async deleteServiceReferences(serviceId: number): Promise<void> {
        await client.delete(`/references/service/${serviceId}`);
    },
};
