import { $api } from '@/shared/api';
import type { IDoctorSummary, IDoctorDetails } from '../model/doctor.types';

export const doctorApi = {
    // Получить список всех докторов (для каталога)
    async getDoctors(): Promise<IDoctorSummary[]> {
        const response = await $api.get<IDoctorSummary[]>('/doctors');
        return response.data;
    },

    // Получить информацию о конкретном докторе по ID (для страницы деталей)
    async getDoctorById(id: string): Promise<IDoctorDetails> {
        const response = await $api.get<IDoctorDetails>(`/doctors/${id}`);
        return response.data;
    },
};