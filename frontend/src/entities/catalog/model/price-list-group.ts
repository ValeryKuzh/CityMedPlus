import type { IMedicalService } from './medical-service';

/** PriceListGroupResponse из Catalog API — раздел прайс-листа. */
export interface IPriceListGroup {
    directionId: number;
    title: string;
    slug: string;
    /** Специальность врачей направления в Doctor API — кто оказывает услуги */
    specialtyId?: number | null;
    services: IMedicalService[];
}
