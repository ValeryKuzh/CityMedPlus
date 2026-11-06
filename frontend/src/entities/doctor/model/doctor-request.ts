import type { QualificationCode } from './qualification-code';

/** Тело POST/PUT /api/doctors (CreateDoctorRequest / UpdateDoctorRequest в Doctor.Contracts). */
export interface IDoctorRequest {
    surname: string;
    name: string;
    patronymic?: string | null;
    /** ГГГГ-ММ-ДД */
    dateOfBirth: string;
    position: string;
    qualification: QualificationCode;
    careerStartYear: number;
    description?: string | null;
    photoUrl?: string | null;
    specialtyIds: number[];
    /** Только для правки: false — скрыть с сайта */
    isActive?: boolean;
}
