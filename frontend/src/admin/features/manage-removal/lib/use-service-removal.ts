import { isNotFoundError } from '@/shared/lib';
import type { IMedicalService } from '@/entities/catalog';
import { bookingAdminApi } from '@/admin/features/manage-booking';
import { catalogAdminApi } from '@/admin/features/manage-catalog';
import { getApiErrorMessage } from '@/admin/shared/lib';
import { RemovalError } from '../model/removal-error';
import { planServiceRemoval } from './plan-service-removal';
import { useRemovalFlow } from './use-removal-flow';

interface IServiceRemovalOptions {
    /** Подсказка про скрытие зависит от страницы: кнопка «Скрыть» или переключатель */
    hideHint: string;
    onDone: (service: IMedicalService) => void;
    onPrepareError: (message: string) => void;
}

/** Удаление услуги: сначала убираем её открытые заявки в Booking, потом удаляем из каталога. */
export function useServiceRemoval({ hideHint, onDone, onPrepareError }: IServiceRemovalOptions) {
    return useRemovalFlow<IMedicalService>({
        prepare: async (service) => planServiceRemoval(service.title, await bookingAdminApi.getServiceReferences(service.id), hideHint),
        execute: async (service) => {
            await bookingAdminApi.deleteServiceReferences(service.id);
            try {
                await catalogAdminApi.deleteService(service.id);
            } catch (failure) {
                if (isNotFoundError(failure)) return;
                throw new RemovalError(
                    `Открытые заявки на услугу уже удалены, но саму услугу удалить не удалось: ${getApiErrorMessage(failure)} Нажмите «Удалить услугу» ещё раз.`,
                );
            }
        },
        onDone,
        onPrepareError,
    });
}
