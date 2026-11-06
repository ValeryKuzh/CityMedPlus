import type { QualificationCode } from '@/entities/doctor';

/** Значения формы врача: всё строками, как в полях ввода; в запрос превращаются при сохранении. */
export interface IDoctorFormValues {
    surname: string;
    name: string;
    patronymic: string;
    position: string;
    dateOfBirth: string;
    careerStartYear: string;
    qualification: QualificationCode;
    specialtyIds: number[];
    /** Текущее фото с сервера — уходит в PUT без изменений */
    photoUrl: string;
    /** Новый файл фото — загружается после сохранения карточки */
    photoFile: File | null;
    /** Убрать текущее фото после сохранения */
    removePhoto: boolean;
    description: string;
    isActive: boolean;
}
