import type { ILocationFormValues } from './location-form-values';
import type { ISocialFormValues } from './social-form-values';

/** Контакты в виде строк формы: числа и необязательные поля пока текст. */
export interface IContactsFormValues {
    city: string;
    street: string;
    email: string;
    hours: string;
    lat: string;
    lon: string;
    landmarks: string[];
    locations: ILocationFormValues[];
    socials: ISocialFormValues[];
}
