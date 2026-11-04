import type { IDoctorSummary } from '../model/doctor-summary';

export function getDoctorInitials(doctor: IDoctorSummary): string {
    return `${doctor.surname.charAt(0)}${doctor.name.charAt(0)}`.toUpperCase();
}
