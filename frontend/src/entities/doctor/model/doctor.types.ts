// Типы совпадают с контрактами Doctor API (Doctor.Contracts), JSON в camelCase.

export type QualificationCode = 'None' | 'Highest' | 'First' | 'Second';

export interface IDoctorSummary {
    id: number;
    surname: string;
    name: string;
    patronymic?: string | null;
    position: string;
    photoUrl?: string | null;
}

export interface IDoctorDetails extends IDoctorSummary {
    /** Текст для отображения, например «Врач высшей категории» (пусто, если категории нет) */
    qualification: string;
    /** Код категории — для форм редактирования */
    qualificationCode: QualificationCode;
    careerStartYear: number;
    experienceYears: number;
    /** Дата в формате ГГГГ-ММ-ДД */
    dateOfBirth: string;
    description?: string | null;
    isActive: boolean;
    specialties: ISpecialty[];
}

export interface ISpecialty {
    id: number;
    name: string;
    description?: string | null;
}
