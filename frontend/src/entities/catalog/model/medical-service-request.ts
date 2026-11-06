/** Тело POST/PUT /api/services (MedicalServiceRequest в Catalog.Contracts). */
export interface IMedicalServiceRequest {
    directionId: number;
    title: string;
    price: number;
    isPriceFrom: boolean;
    durationMinutes?: number | null;
    isOnlineBookable: boolean;
    preparation?: string | null;
    sortOrder: number;
    isActive: boolean;
}
