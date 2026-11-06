import { CLINIC } from '@/shared/config';

/** Название помещения центра по id из CLINIC.locations. */
export const locationTitle = (locationId: string) => CLINIC.locations.find((location) => location.id === locationId)?.title ?? locationId;
