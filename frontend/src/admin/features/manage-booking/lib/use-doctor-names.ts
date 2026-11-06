import { useMemo } from 'react';
import { getDoctorFullName } from '@/entities/doctor';
import { useAsyncData } from '@/shared/lib';
import { doctorsAdminApi } from '@/admin/features/manage-doctors';

/** Все специалисты (включая скрытых) и их ФИО по id — Booking API хранит только идентификаторы. */
export function useDoctorNames() {
    const doctors = useAsyncData('admin-booking-doctors', () => doctorsAdminApi.getAll());

    const names = useMemo(() => {
        const map = new Map<number, string>();
        (doctors.data ?? []).forEach((doctor) => map.set(doctor.id, getDoctorFullName(doctor)));
        return map;
    }, [doctors.data]);

    const list = useMemo(
        () => (doctors.data ?? []).map((doctor) => ({ id: doctor.id, name: getDoctorFullName(doctor), position: doctor.position, isActive: doctor.isActive })),
        [doctors.data],
    );

    return { names, list, error: doctors.error, isLoading: doctors.isLoading && !doctors.data, retry: doctors.retry };
}
