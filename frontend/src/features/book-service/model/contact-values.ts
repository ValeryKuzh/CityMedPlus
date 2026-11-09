/** Контакты пациента — общие для формы заявки. */
export interface IContactValues {
    patientName: string;
    phone: string;
    comment: string;
    consent: boolean;
    /** Поле-ловушка для ботов: человек его не видит и не заполняет */
    website: string;
}

export const EMPTY_CONTACTS: IContactValues = { patientName: '', phone: '', comment: '', consent: false, website: '' };
