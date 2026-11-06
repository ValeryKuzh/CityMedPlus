import type { IDirectionDetails, IDirectionRequest } from '@/entities/catalog';
import type { DirectionFormErrors, IDirectionFormValues } from './direction-form-values';

/** Ограничения совпадают с DirectionRequest на бэкенде. */
export const DIRECTION_LIMITS = { title: 150, slug: 100, description: 1000, maxSortOrder: 10000 } as const;

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function emptyDirectionForm(nextSortOrder: number): IDirectionFormValues {
    return { title: '', slug: '', description: '', sortOrder: String(nextSortOrder), isActive: true };
}

export function directionToFormValues(direction: IDirectionDetails): IDirectionFormValues {
    return {
        title: direction.title,
        slug: direction.slug,
        description: direction.description ?? '',
        sortOrder: String(direction.sortOrder),
        isActive: direction.isActive,
    };
}

/** specialtyId — одноимённая специальность врачей (её создаёт и переименовывает страница правки). */
export function directionFormToRequest(values: IDirectionFormValues, specialtyId: number | null): IDirectionRequest {
    return {
        title: values.title.trim(),
        slug: values.slug.trim().toLowerCase() || null,
        description: values.description.trim() || null,
        specialtyId,
        sortOrder: Number(values.sortOrder) || 0,
        isActive: values.isActive,
    };
}

export function validateDirectionForm(values: IDirectionFormValues): DirectionFormErrors {
    const errors: DirectionFormErrors = {};
    const slug = values.slug.trim().toLowerCase();
    const sortOrder = Number(values.sortOrder);

    if (!values.title.trim()) errors.title = 'Обязательное поле';
    else if (values.title.trim().length > DIRECTION_LIMITS.title) errors.title = `Не длиннее ${DIRECTION_LIMITS.title} символов`;

    if (slug && (!SLUG_PATTERN.test(slug) || slug.length > DIRECTION_LIMITS.slug)) {
        errors.slug = 'Только латинские буквы, цифры и дефисы, например «kardiologiya»';
    }

    if (values.description.length > DIRECTION_LIMITS.description) {
        errors.description = `Не длиннее ${DIRECTION_LIMITS.description} символов`;
    }

    if (values.sortOrder && (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > DIRECTION_LIMITS.maxSortOrder)) {
        errors.sortOrder = `Целое число от 0 до ${DIRECTION_LIMITS.maxSortOrder}`;
    }

    return errors;
}
