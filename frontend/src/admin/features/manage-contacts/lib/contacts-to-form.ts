import type { ClinicInfo } from '@/shared/config';
import type { IContactsFormValues } from '../model/contacts-form-values';

export function contactsToForm(contacts: ClinicInfo): IContactsFormValues {
    return {
        city: contacts.city,
        street: contacts.street,
        email: contacts.email,
        hours: contacts.hours,
        lat: String(contacts.coordinates.lat),
        lon: String(contacts.coordinates.lon),
        landmarks: [...contacts.landmarks],
        locations: contacts.locations.map((location) => ({
            id: location.id,
            title: location.title,
            shortTitle: location.shortTitle,
            hours: location.hours,
            note: location.note ?? '',
            isMain: Boolean(location.isMain),
            phones: location.phones.map((phone) => ({ number: phone.number, kind: phone.kind, messengers: [...(phone.messengers ?? [])] })),
        })),
        socials: contacts.socials.map((social) => ({ network: social.network, url: social.url, label: social.label })),
    };
}
