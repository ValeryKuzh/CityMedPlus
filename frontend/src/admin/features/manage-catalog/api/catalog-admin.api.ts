import type {
    IDirection,
    IDirectionDetails,
    IDirectionRequest,
    IMedicalService,
    IMedicalServiceRequest,
} from '@/entities/catalog';
import { ENV } from '@/shared/config';
import { createAuthorizedClient } from '@/admin/entities/session';

const client = createAuthorizedClient(ENV.CATALOG_URL);

// Как на сайте: направления по алфавиту, услуги — группами в том же порядке
const collator = new Intl.Collator('ru');

/** Catalog API под авторизацией менеджера/администратора: со скрытыми направлениями и услугами. */
export const catalogAdminApi = {
    async getDirections(): Promise<IDirection[]> {
        const response = await client.get<IDirection[]>('/directions', { params: { includeInactive: true } });
        return response.data.sort((a, b) => collator.compare(a.title, b.title));
    },

    async getDirection(id: number): Promise<IDirectionDetails> {
        const response = await client.get<IDirectionDetails>(`/directions/${id}`);
        return response.data;
    },

    /** Направления, которые ссылаются на специальность, включая скрытые. */
    async getDirectionsBySpecialty(specialtyId: number): Promise<IDirection[]> {
        const response = await client.get<IDirection[]>(`/directions/by-specialty/${specialtyId}`);
        return response.data;
    },

    async createDirection(request: IDirectionRequest): Promise<IDirectionDetails> {
        const response = await client.post<IDirectionDetails>('/directions', request);
        return response.data;
    },

    async updateDirection(id: number, request: IDirectionRequest): Promise<IDirectionDetails> {
        const response = await client.put<IDirectionDetails>(`/directions/${id}`, request);
        return response.data;
    },

    /** Удаляет пустое направление; с услугами сервер ответит 409. */
    async deleteDirection(id: number): Promise<void> {
        await client.delete(`/directions/${id}`);
    },

    /** Все услуги, включая скрытые, в порядке прайс-листа. */
    async getServices(): Promise<IMedicalService[]> {
        const response = await client.get<IMedicalService[]>('/services', { params: { includeInactive: true } });
        // Сортировка устойчивая: внутри направления сохраняется порядок услуг
        return response.data.sort((a, b) => collator.compare(a.directionTitle, b.directionTitle));
    },

    async getService(id: number): Promise<IMedicalService> {
        const response = await client.get<IMedicalService>(`/services/${id}`);
        return response.data;
    },

    async createService(request: IMedicalServiceRequest): Promise<IMedicalService> {
        const response = await client.post<IMedicalService>('/services', request);
        return response.data;
    },

    async updateService(id: number, request: IMedicalServiceRequest): Promise<IMedicalService> {
        const response = await client.put<IMedicalService>(`/services/${id}`, request);
        return response.data;
    },

    async deleteService(id: number): Promise<void> {
        await client.delete(`/services/${id}`);
    },
};
