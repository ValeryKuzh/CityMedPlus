import { normalizePhone } from '@/entities/booking';
import type { IContactValues } from '../model/contact-values';

/** Те же проверки, что на сервере, — чтобы показать ошибку сразу. */
export function validateContacts(values: IContactValues): Record<string, string> {
    const errors: Record<string, string> = {};
    if (!values.patientName.trim()) errors.patientName = 'Укажите, как к вам обращаться';
    if (!normalizePhone(values.phone)) errors.phone = 'Укажите белорусский номер, например +375 29 123-45-67';
    if (!values.consent) errors.consent = 'Без согласия мы не сможем записать вас';
    return errors;
}
