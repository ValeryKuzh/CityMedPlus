import type { IDoctorSummary } from '../model/doctor-summary';

export function getDoctorFullName(doctor: IDoctorSummary): string {
    return [doctor.surname, doctor.name, doctor.patronymic].filter(Boolean).join(' ');
}
