import type { IDoctorFormValues } from './doctor-form-values';

export type DoctorFormField = keyof IDoctorFormValues;

export type DoctorFormErrors = Partial<Record<DoctorFormField, string>>;
