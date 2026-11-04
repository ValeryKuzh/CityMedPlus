import { $api } from '@/shared/api';
import { ENV } from '@/shared/config';
import type { IDoctorSummary } from '../model/doctor-summary';
import type { IDoctorDetails } from '../model/doctor-details';
import type { IDoctorsFilter } from '../model/doctors-filter';
import type { ISpecialty } from '../model/specialty';
import { MOCK_DOCTORS, MOCK_SPECIALTIES } from './doctor.mocks';

const delay = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

function filterMockDoctors({ specialtyId, search }: IDoctorsFilter): IDoctorSummary[] {
    const query = search?.trim().toLowerCase();
    return MOCK_DOCTORS.filter((doctor) => {
        const bySpecialty = !specialtyId || doctor.specialties.some((item) => item.id === specialtyId);
        const text = `${doctor.surname} ${doctor.name} ${doctor.patronymic ?? ''} ${doctor.position}`.toLowerCase();
        return bySpecialty && (!query || text.includes(query));
    });
}

export const doctorApi = {
    /** Каталог врачей (отсортирован по ФИО на бэкенде). */
    async getDoctors(filter: IDoctorsFilter = {}): Promise<IDoctorSummary[]> {
        if (ENV.USE_MOCKS) {
            await delay(350);
            return filterMockDoctors(filter);
        }

        const response = await $api.get<IDoctorSummary[]>('/doctors', {
            params: {
                specialtyId: filter.specialtyId,
                search: filter.search?.trim() || undefined,
            },
        });
        return response.data;
    },

    /** Подробная информация о враче. */
    async getDoctorById(id: number): Promise<IDoctorDetails> {
        if (ENV.USE_MOCKS) {
            await delay(300);
            const doctor = MOCK_DOCTORS.find((item) => item.id === id);
            if (!doctor) {
                throw Object.assign(new Error('Doctor not found'), { status: 404 });
            }
            return doctor;
        }

        const response = await $api.get<IDoctorDetails>(`/doctors/${id}`);
        return response.data;
    },

    /** Справочник специальностей — для фильтра каталога. */
    async getSpecialties(): Promise<ISpecialty[]> {
        if (ENV.USE_MOCKS) {
            await delay(200);
            return MOCK_SPECIALTIES;
        }

        const response = await $api.get<ISpecialty[]>('/specialties');
        return response.data;
    },
};
