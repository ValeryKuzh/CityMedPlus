import type { ClinicInfo, SocialNetwork } from '@/shared/config';
import type { IContactsFormValues } from '../model/contacts-form-values';
import { parseCoordinate } from './parse-coordinate';

/** Собирает тело PUT /contacts из проверенной формы; порядковые номера помещений ставятся по порядку в форме. */
export function formToContacts(values: IContactsFormValues): ClinicInfo {
    return {
        city: values.city.trim(),
        street: values.street.trim(),
        email: values.email.trim(),
        hours: values.hours.trim(),
        coordinates: { lat: parseCoordinate(values.lat), lon: parseCoordinate(values.lon) },
        landmarks: values.landmarks.map((landmark) => landmark.trim()),
        locations: values.locations.map((location, index) => ({
            id: location.id,
            index: index + 1,
            title: location.title.trim(),
            shortTitle: location.shortTitle.trim(),
            hours: location.hours.trim(),
            isMain: location.isMain,
            note: location.note.trim() || undefined,
            phones: location.phones.map((phone) => ({
                number: phone.number.trim(),
                kind: phone.kind,
                messengers: phone.kind === 'mobile' && phone.messengers.length > 0 ? phone.messengers : undefined,
            })),
        })),
        socials: values.socials.map((social) => ({
            network: social.network as SocialNetwork,
            url: social.url.trim(),
            label: social.label.trim(),
        })),
    };
}
