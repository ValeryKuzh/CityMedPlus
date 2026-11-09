import { isNotFoundError } from '@/shared/lib';
import { getDoctorFullName, type IDoctorSummary } from '@/entities/doctor';
import { bookingAdminApi } from '@/admin/features/manage-booking';
import { doctorsAdminApi } from '@/admin/features/manage-doctors';
import { getApiErrorMessage } from '@/admin/shared/lib';
import { RemovalError } from '../model/removal-error';
import { planDoctorRemoval } from './plan-doctor-removal';
import { useRemovalFlow } from './use-removal-flow';

interface IDoctorRemovalOptions {
    onDone: (doctor: IDoctorSummary) => void;
    onPrepareError: (message: string) => void;
}

/** Удаление специалиста навсегда: сначала чистим смены и кабинет в Booking, потом удаляем карточку. */
export function useDoctorRemoval({ onDone, onPrepareError }: IDoctorRemovalOptions) {
    return useRemovalFlow<IDoctorSummary>({
        prepare: async (doctor) => planDoctorRemoval(getDoctorFullName(doctor), await bookingAdminApi.getDoctorReferences(doctor.id)),
        execute: async (doctor) => {
            await bookingAdminApi.deleteDoctorReferences(doctor.id);
            try {
                await doctorsAdminApi.deletePermanently(doctor.id);
            } catch (failure) {
                if (isNotFoundError(failure)) return;
                throw new RemovalError(
                    `Смены и кабинет специалиста уже убраны, но карточку удалить не удалось: ${getApiErrorMessage(failure)} Нажмите «Удалить навсегда» ещё раз.`,
                );
            }
        },
        onDone,
        onPrepareError,
    });
}
