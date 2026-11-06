import { useMemo } from 'react';
import { useAsyncData } from '@/shared/lib';
import { bookingAdminApi } from '../api/booking-admin.api';
import type { IDoctorRoom } from '../model/doctor-room';

/** Закреплённые кабинеты специалистов по id специалиста. version — перезагрузить после изменений. */
export function useDoctorRooms(version: number | string = 0) {
    const assignments = useAsyncData(`admin-doctor-rooms:${version}`, () => bookingAdminApi.getDoctorRooms());

    const byDoctor = useMemo(() => {
        const map = new Map<number, IDoctorRoom>();
        (assignments.data ?? []).forEach((assignment) => map.set(assignment.doctorId, assignment));
        return map;
    }, [assignments.data]);

    return { byDoctor, error: assignments.error, isLoading: assignments.isLoading && !assignments.data, retry: assignments.retry };
}
