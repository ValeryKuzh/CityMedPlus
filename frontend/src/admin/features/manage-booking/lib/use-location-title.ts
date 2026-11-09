import { useClinic } from '@/entities/clinic';

/** Название помещения центра по его id; следует за контактами, которые правят в админке. */
export function useLocationTitle() {
    const clinic = useClinic();
    return (locationId: string) => clinic.locations.find((location) => location.id === locationId)?.title ?? locationId;
}
