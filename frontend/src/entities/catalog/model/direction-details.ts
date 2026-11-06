import type { IDirection } from './direction';
import type { IMedicalService } from './medical-service';

/** DirectionDetailsResponse из Catalog API — страница направления. */
export interface IDirectionDetails extends IDirection {
    services: IMedicalService[];
}
