import type { IDoctorSummary } from './doctor-summary';
import type { ISpecialty } from './specialty';
import type { QualificationCode } from './qualification-code';

/** DoctorDetailsResponse из Doctor API — страница врача. */
export interface IDoctorDetails extends IDoctorSummary {
    /** Текст для отображения, например «Врач высшей категории» (пусто, если категории нет) */
    qualification: string;
    qualificationCode: QualificationCode;
    careerStartYear: number;
    experienceYears: number;
    /** Дата в формате ГГГГ-ММ-ДД */
    dateOfBirth: string;
    description?: string | null;
    isActive: boolean;
    specialties: ISpecialty[];
}
