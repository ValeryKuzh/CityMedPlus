import { CLINIC } from '@/shared/config';

/** «Помещение 53» по id помещения из ответа Booking API. */
export function getLocationTitle(locationId: string): string {
    return CLINIC.locations.find((location) => location.id === locationId)?.title ?? '';
}
