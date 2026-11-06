import axios from 'axios';
import { ENV } from '@/shared/config';
import type { IDirection } from '../model/direction';
import type { IDirectionDetails } from '../model/direction-details';
import type { IMedicalService } from '../model/medical-service';
import type { IPriceListGroup } from '../model/price-list-group';
import { MOCK_DIRECTION_META, MOCK_PRICE_LIST } from './catalog.mocks';

const client = axios.create({ baseURL: ENV.CATALOG_URL, timeout: ENV.TIMEOUT });

// Направления на сайте — всегда по алфавиту, в том числе новые из админки
const byTitle = (a: { title: string }, b: { title: string }) => a.title.localeCompare(b.title, 'ru');

const delay = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

function mockDirection(group: IPriceListGroup, index: number): IDirection {
    const meta = MOCK_DIRECTION_META.find((item) => item.id === group.directionId);
    return {
        id: group.directionId,
        title: group.title,
        slug: group.slug,
        description: meta?.description,
        specialtyId: meta?.specialtyId,
        sortOrder: (index + 1) * 10,
        isActive: true,
        servicesCount: group.services.length,
        minPrice: Math.min(...group.services.map((service) => service.price)),
    };
}

/** Каталог услуг для сайта: только видимые направления и услуги. */
export const catalogApi = {
    async getDirections(): Promise<IDirection[]> {
        if (ENV.USE_MOCKS) {
            await delay(250);
            return MOCK_PRICE_LIST.map(mockDirection).sort(byTitle);
        }
        const response = await client.get<IDirection[]>('/directions');
        return response.data.sort(byTitle);
    },

    async getDirectionBySlug(slug: string): Promise<IDirectionDetails> {
        if (ENV.USE_MOCKS) {
            await delay(250);
            const index = MOCK_PRICE_LIST.findIndex((group) => group.slug === slug);
            if (index < 0) {
                throw Object.assign(new Error('Direction not found'), { status: 404 });
            }
            return { ...mockDirection(MOCK_PRICE_LIST[index], index), services: MOCK_PRICE_LIST[index].services };
        }
        const response = await client.get<IDirectionDetails>(`/directions/by-slug/${encodeURIComponent(slug)}`);
        return response.data;
    },

    async getPriceList(): Promise<IPriceListGroup[]> {
        if (ENV.USE_MOCKS) {
            await delay(250);
            return [...MOCK_PRICE_LIST].sort(byTitle);
        }
        const response = await client.get<IPriceListGroup[]>('/price-list');
        return response.data.sort(byTitle);
    },

    /** Все видимые услуги одним списком — для поиска по каталогу. */
    async getAllServices(): Promise<IMedicalService[]> {
        const groups = await catalogApi.getPriceList();
        return groups.flatMap((group) => group.services);
    },
};
