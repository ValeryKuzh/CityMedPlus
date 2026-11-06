import type { IDoctorDetails, IDoctorRequest, IDoctorSummary, ISpecialty } from '@/entities/doctor';
import { ENV } from '@/shared/config';
import { createAuthorizedClient } from '@/admin/entities/session';
import type { ISpecialtyRequest } from '../model/specialty-request';

const client = createAuthorizedClient(ENV.API_URL);

/** Doctor API под авторизацией менеджера/администратора. */
export const doctorsAdminApi = {
    /** Все врачи, включая скрытых с сайта. */
    async getAll(search?: string): Promise<IDoctorSummary[]> {
        const response = await client.get<IDoctorSummary[]>('/doctors', {
            params: { includeInactive: true, search: search?.trim() || undefined },
        });
        return response.data;
    },

    /** Врачи направления (специальности), включая скрытых. */
    async getBySpecialty(specialtyId: number): Promise<IDoctorSummary[]> {
        const response = await client.get<IDoctorSummary[]>('/doctors', { params: { includeInactive: true, specialtyId } });
        return response.data;
    },

    async getById(id: number): Promise<IDoctorDetails> {
        const response = await client.get<IDoctorDetails>(`/doctors/${id}`);
        return response.data;
    },

    async getSpecialties(): Promise<ISpecialty[]> {
        const response = await client.get<ISpecialty[]>('/specialties');
        return response.data;
    },

    async createSpecialty(request: ISpecialtyRequest): Promise<ISpecialty> {
        const response = await client.post<ISpecialty>('/specialties', request);
        return response.data;
    },

    async updateSpecialty(id: number, request: ISpecialtyRequest): Promise<ISpecialty> {
        const response = await client.put<ISpecialty>(`/specialties/${id}`, request);
        return response.data;
    },

    /** Удаляет специальность; если она назначена врачам, сервер ответит 409. */
    async deleteSpecialty(id: number): Promise<void> {
        await client.delete(`/specialties/${id}`);
    },

    async create(request: IDoctorRequest): Promise<IDoctorDetails> {
        const response = await client.post<IDoctorDetails>('/doctors', request);
        return response.data;
    },

    async update(id: number, request: IDoctorRequest): Promise<IDoctorDetails> {
        const response = await client.put<IDoctorDetails>(`/doctors/${id}`, request);
        return response.data;
    },

    /** Мягкое удаление: врач скрывается с сайта (isActive = false), вернуть можно правкой. */
    async hide(id: number): Promise<void> {
        await client.delete(`/doctors/${id}`);
    },

    /** Удаляет специалиста насовсем вместе с фото. Отменить нельзя. */
    async deletePermanently(id: number): Promise<void> {
        await client.delete(`/doctors/${id}/permanent`);
    },

    /** Загружает фото в хранилище и ставит его врачу; прежнее фото удаляется на сервере. */
    async uploadPhoto(id: number, file: File): Promise<IDoctorDetails> {
        const form = new FormData();
        form.append('file', file);
        // Content-Type с границей multipart браузер выставит сам
        const response = await client.post<IDoctorDetails>(`/doctors/${id}/photo`, form, {
            headers: { 'Content-Type': undefined },
        });
        return response.data;
    },

    /** Убирает фото врача — на сайте будут инициалы. */
    async deletePhoto(id: number): Promise<void> {
        await client.delete(`/doctors/${id}/photo`);
    },
};
