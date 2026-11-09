import type { IUserFormValues } from './user-form-values';

export type UserFormErrors = Partial<Record<keyof IUserFormValues, string>>;
