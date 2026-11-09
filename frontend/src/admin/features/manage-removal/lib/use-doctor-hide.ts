import { getDoctorFullName, type IDoctorSummary } from '@/entities/doctor';
import { bookingAdminApi } from '@/admin/features/manage-booking';
import { doctorsAdminApi } from '@/admin/features/manage-doctors';
import { planDoctorHide } from './plan-doctor-hide';
import { useRemovalFlow } from './use-removal-flow';

interface IDoctorHideOptions {
    onDone: (doctor: IDoctorSummary) => void;
}

/** Скрытие специалиста с сайта; если у него есть расписание, подтверждение это отмечает. */
export function useDoctorHide({ onDone }: IDoctorHideOptions) {
    return useRemovalFlow<IDoctorSummary>({
        prepare: async (doctor) => {
            const refs = await bookingAdminApi.getDoctorReferences(doctor.id).catch(() => null);
            return planDoctorHide(getDoctorFullName(doctor), refs);
        },
        execute: (doctor) => doctorsAdminApi.hide(doctor.id),
        onDone,
        onPrepareError: () => undefined,
    });
}
