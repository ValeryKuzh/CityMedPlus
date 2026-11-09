import type { IMedicalService, IMedicalServiceRequest } from '@/entities/catalog';
import type { IServiceFormValues, ServiceFormErrors } from './service-form-values';

/** Ограничения совпадают с MedicalServiceRequest на бэкенде. */
export const SERVICE_LIMITS = {
    title: 200,
    preparation: 1000,
    maxPrice: 100000,
    minDuration: 5,
    maxDuration: 600,
    maxSortOrder: 10000,
} as const;

/** Быстрый выбор длительности в минутах. */
export const DURATION_PRESETS = [10, 15, 20, 30, 40, 60, 90] as const;

/** «12,50» → 12.5; пустая или кривая строка → NaN. */
export function parsePrice(value: string): number {
    const normalized = value.replace(/\s/g, '').replace(',', '.');
    return normalized === '' ? Number.NaN : Number(normalized);
}

export function emptyServiceForm(directionId: number | null, nextSortOrder: number): IServiceFormValues {
    return {
        directionId: directionId ? String(directionId) : '',
        title: '',
        price: '',
        isPriceFrom: false,
        durationMinutes: '30',
        isOnlineBookable: true,
        preparation: '',
        sortOrder: String(nextSortOrder),
        isActive: true,
    };
}

export function serviceToFormValues(service: IMedicalService): IServiceFormValues {
    return {
        directionId: String(service.directionId),
        title: service.title,
        price: String(service.price).replace('.', ','),
        isPriceFrom: service.isPriceFrom,
        durationMinutes: service.durationMinutes ? String(service.durationMinutes) : '',
        isOnlineBookable: Boolean(service.isOnlineBookable),
        preparation: service.preparation ?? '',
        sortOrder: String(service.sortOrder),
        isActive: service.isActive,
    };
}

export function serviceFormToRequest(values: IServiceFormValues): IMedicalServiceRequest {
    return {
        directionId: Number(values.directionId),
        title: values.title.trim(),
        price: Math.round(parsePrice(values.price) * 100) / 100,
        isPriceFrom: values.isPriceFrom,
        durationMinutes: values.durationMinutes ? Number(values.durationMinutes) : null,
        isOnlineBookable: values.isOnlineBookable,
        preparation: values.preparation.trim() || null,
        sortOrder: Number(values.sortOrder) || 0,
        isActive: values.isActive,
    };
}

/** Тот же запрос из ответа API — для быстрых действий в списке (скрыть / показать). */
export function serviceToRequest(service: IMedicalService, patch: Partial<IMedicalServiceRequest> = {}): IMedicalServiceRequest {
    return {
        directionId: service.directionId,
        title: service.title,
        price: service.price,
        isPriceFrom: service.isPriceFrom,
        durationMinutes: service.durationMinutes ?? null,
        isOnlineBookable: Boolean(service.isOnlineBookable),
        preparation: service.preparation ?? null,
        sortOrder: service.sortOrder,
        isActive: service.isActive,
        ...patch,
    };
}

export function validateServiceForm(values: IServiceFormValues): ServiceFormErrors {
    const errors: ServiceFormErrors = {};
    const price = parsePrice(values.price);
    const duration = Number(values.durationMinutes);
    const sortOrder = Number(values.sortOrder);

    if (!values.directionId) errors.directionId = 'Выберите направление';

    if (!values.title.trim()) errors.title = 'Обязательное поле';
    else if (values.title.trim().length > SERVICE_LIMITS.title) errors.title = `Не длиннее ${SERVICE_LIMITS.title} символов`;

    if (!values.price.trim()) errors.price = 'Укажите цену';
    else if (Number.isNaN(price) || price < 0 || price > SERVICE_LIMITS.maxPrice) errors.price = 'Число, например 45 или 12,50';

    if (values.durationMinutes && (!Number.isInteger(duration) || duration < SERVICE_LIMITS.minDuration || duration > SERVICE_LIMITS.maxDuration)) {
        errors.durationMinutes = `Целое число минут от ${SERVICE_LIMITS.minDuration} до ${SERVICE_LIMITS.maxDuration}`;
    }

    if (values.isOnlineBookable && !values.durationMinutes && !errors.durationMinutes) {
        errors.durationMinutes = 'Чтобы услугу можно было заказать через сайт, нужна длительность — она задаёт длину приёма в расписании';
    }

    if (values.preparation.length > SERVICE_LIMITS.preparation) {
        errors.preparation = `Не длиннее ${SERVICE_LIMITS.preparation} символов`;
    }

    if (values.sortOrder && (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > SERVICE_LIMITS.maxSortOrder)) {
        errors.sortOrder = `Целое число от 0 до ${SERVICE_LIMITS.maxSortOrder}`;
    }

    return errors;
}
