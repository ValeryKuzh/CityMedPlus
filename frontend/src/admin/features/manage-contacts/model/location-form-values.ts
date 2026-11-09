import type { IPhoneFormValues } from './phone-form-values';

export interface ILocationFormValues {
    /** Задаётся при создании и дальше не меняется: на него ссылаются кабинеты */
    id: string;
    title: string;
    shortTitle: string;
    hours: string;
    note: string;
    isMain: boolean;
    phones: IPhoneFormValues[];
}
