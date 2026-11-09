import type { ContactErrors } from '../model/contact-errors';
import { CONTACTS_LIMITS } from '../model/contacts-limits';
import type { IContactsFormValues } from '../model/contacts-form-values';
import { contactKeys } from './contact-error-keys';
import { parseCoordinate } from './parse-coordinate';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REQUIRED = 'Заполните поле';

const isHttpUrl = (text: string) => {
    try {
        const url = new URL(text);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
};

/** Те же правила, что на сервере, чтобы не ловить 400 на очевидном. Ключи — из contactKeys. */
export function validateContacts(values: IContactsFormValues): ContactErrors {
    const errors: ContactErrors = {};
    const required = (key: string, text: string) => {
        if (!text.trim()) errors[key] = REQUIRED;
    };

    required('city', values.city);
    required('street', values.street);
    required('hours', values.hours);

    if (!values.email.trim()) errors.email = REQUIRED;
    else if (!EMAIL.test(values.email.trim())) errors.email = 'Введите адрес вида name@example.by';

    const lat = parseCoordinate(values.lat);
    if (Number.isNaN(lat)) errors.lat = 'Введите число, например 53.681951';
    else if (lat < -90 || lat > 90) errors.lat = 'Широта от -90 до 90';

    const lon = parseCoordinate(values.lon);
    if (Number.isNaN(lon)) errors.lon = 'Введите число, например 27.125609';
    else if (lon < -180 || lon > 180) errors.lon = 'Долгота от -180 до 180';

    if (values.landmarks.length > CONTACTS_LIMITS.landmarks) errors.landmarks = `Не больше ${CONTACTS_LIMITS.landmarks} ориентиров`;
    values.landmarks.forEach((landmark, index) => {
        if (!landmark.trim()) errors[contactKeys.landmark(index)] = 'Заполните или удалите ориентир';
    });

    if (values.locations.length === 0) errors.locations = 'Нужно хотя бы одно помещение';
    if (values.locations.length > CONTACTS_LIMITS.locations) errors.locations = `Не больше ${CONTACTS_LIMITS.locations} помещений`;
    if (values.locations.length > 0 && values.locations.filter((location) => location.isMain).length !== 1) {
        errors.main = 'Выберите одно главное помещение';
    }

    const seenIds = new Set<string>();
    values.locations.forEach((location) => {
        const key = (field: string) => contactKeys.location(location.id, field);
        if (!CONTACTS_LIMITS.locationIdPattern.test(location.id) || seenIds.has(location.id)) {
            errors[key('title')] = 'Идентификатор помещения неверный или повторяется';
        }
        seenIds.add(location.id);
        required(key('title'), location.title);
        required(key('shortTitle'), location.shortTitle);
        required(key('hours'), location.hours);

        if (location.phones.length === 0) errors[key('phones')] = 'Добавьте хотя бы один телефон';
        if (location.phones.length > CONTACTS_LIMITS.phonesPerLocation) errors[key('phones')] = `Не больше ${CONTACTS_LIMITS.phonesPerLocation} телефонов`;
        location.phones.forEach((phone, index) => {
            const digits = phone.number.replace(/\D/g, '').length;
            if (!phone.number.trim()) errors[contactKeys.phone(location.id, index)] = REQUIRED;
            else if (digits < 5) errors[contactKeys.phone(location.id, index)] = 'Введите номер полностью';
        });
    });

    if (values.socials.length > CONTACTS_LIMITS.socials) errors.socials = `Не больше ${CONTACTS_LIMITS.socials} ссылок`;
    values.socials.forEach((social, index) => {
        if (!social.url.trim()) errors[contactKeys.social(index, 'url')] = REQUIRED;
        else if (!isHttpUrl(social.url.trim())) errors[contactKeys.social(index, 'url')] = 'Ссылка должна начинаться с http:// или https://';
        required(contactKeys.social(index, 'label'), social.label);
    });

    return errors;
}
