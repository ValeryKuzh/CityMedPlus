import type { IDoctorDetails, IDoctorRequest, QualificationCode } from '@/entities/doctor';
import type { DoctorFormErrors } from './doctor-form-field';
import type { IDoctorFormValues } from './doctor-form-values';

export const QUALIFICATION_OPTIONS: { value: QualificationCode; label: string }[] = [
    { value: 'None', label: 'Без категории' },
    { value: 'Second', label: 'Вторая категория' },
    { value: 'First', label: 'Первая категория' },
    { value: 'Highest', label: 'Высшая категория' },
];

/** Ограничения совпадают с атрибутами в DoctorRequestBase на бэкенде. */
export const DOCTOR_LIMITS = {
    nameLength: 50,
    positionLength: 100,
    descriptionLength: 2000,
    /** Совпадает с DoctorPhotoRules.MaxFileSizeBytes на бэкенде */
    photoMaxBytes: 5 * 1024 * 1024,
    minCareerYear: 1950,
} as const;

export const EMPTY_DOCTOR_FORM: IDoctorFormValues = {
    surname: '',
    name: '',
    patronymic: '',
    position: '',
    dateOfBirth: '',
    careerStartYear: '',
    qualification: 'None',
    specialtyIds: [],
    photoUrl: '',
    photoFile: null,
    removePhoto: false,
    description: '',
    isActive: true,
};

export function doctorToFormValues(doctor: IDoctorDetails): IDoctorFormValues {
    return {
        surname: doctor.surname,
        name: doctor.name,
        patronymic: doctor.patronymic ?? '',
        position: doctor.position,
        dateOfBirth: doctor.dateOfBirth,
        careerStartYear: String(doctor.careerStartYear),
        qualification: doctor.qualificationCode,
        specialtyIds: doctor.specialties.map((specialty) => specialty.id),
        photoUrl: doctor.photoUrl ?? '',
        photoFile: null,
        removePhoto: false,
        description: doctor.description ?? '',
        isActive: doctor.isActive,
    };
}

export function formValuesToRequest(values: IDoctorFormValues): IDoctorRequest {
    const optional = (value: string) => value.trim() || null;

    return {
        surname: values.surname.trim(),
        name: values.name.trim(),
        patronymic: optional(values.patronymic),
        position: values.position.trim(),
        dateOfBirth: values.dateOfBirth,
        careerStartYear: Number(values.careerStartYear),
        qualification: values.qualification,
        specialtyIds: values.specialtyIds,
        photoUrl: optional(values.photoUrl),
        description: optional(values.description),
        isActive: values.isActive,
    };
}

export const PHOTO_ACCEPT = 'image/jpeg,image/png,image/webp';

/** Проверка файла фото до загрузки: тип и размер (сервер всё равно проверит сигнатуру файла). */
export function validatePhotoFile(file: File): string | null {
    if (!PHOTO_ACCEPT.split(',').includes(file.type)) {
        return 'Подойдёт фото в формате JPEG, PNG или WebP.';
    }
    if (file.size > DOCTOR_LIMITS.photoMaxBytes) {
        return `Файл больше ${DOCTOR_LIMITS.photoMaxBytes / (1024 * 1024)} МБ — уменьшите фото.`;
    }
    return null;
}

/** Проверка до отправки — те же правила, что на бэкенде, чтобы не ловить 400 на очевидном. */
export function validateDoctorForm(values: IDoctorFormValues): DoctorFormErrors {
    const errors: DoctorFormErrors = {};
    const currentYear = new Date().getFullYear();
    const required = 'Обязательное поле';

    if (!values.surname.trim()) errors.surname = required;
    else if (values.surname.trim().length > DOCTOR_LIMITS.nameLength) errors.surname = `Не длиннее ${DOCTOR_LIMITS.nameLength} символов`;

    if (!values.name.trim()) errors.name = required;
    else if (values.name.trim().length > DOCTOR_LIMITS.nameLength) errors.name = `Не длиннее ${DOCTOR_LIMITS.nameLength} символов`;

    if (values.patronymic.trim().length > DOCTOR_LIMITS.nameLength) errors.patronymic = `Не длиннее ${DOCTOR_LIMITS.nameLength} символов`;

    if (!values.position.trim()) errors.position = required;
    else if (values.position.trim().length > DOCTOR_LIMITS.positionLength) errors.position = `Не длиннее ${DOCTOR_LIMITS.positionLength} символов`;

    if (!values.dateOfBirth) errors.dateOfBirth = required;
    else if (new Date(values.dateOfBirth) > new Date()) errors.dateOfBirth = 'Дата рождения не может быть в будущем';

    const year = Number(values.careerStartYear);
    if (!values.careerStartYear) errors.careerStartYear = required;
    else if (!Number.isInteger(year) || year < DOCTOR_LIMITS.minCareerYear || year > currentYear) {
        errors.careerStartYear = `Год от ${DOCTOR_LIMITS.minCareerYear} до ${currentYear}`;
    } else if (values.dateOfBirth && year < new Date(values.dateOfBirth).getFullYear() + 16) {
        errors.careerStartYear = 'Год начала практики слишком близок к дате рождения';
    }

    if (values.photoFile) {
        const photoError = validatePhotoFile(values.photoFile);
        if (photoError) errors.photoFile = photoError;
    }

    if (values.description.length > DOCTOR_LIMITS.descriptionLength) {
        errors.description = `Не длиннее ${DOCTOR_LIMITS.descriptionLength} символов`;
    }

    return errors;
}
