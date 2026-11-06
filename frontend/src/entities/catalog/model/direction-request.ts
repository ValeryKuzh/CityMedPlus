/** Тело POST/PUT /api/directions (DirectionRequest в Catalog.Contracts). */
export interface IDirectionRequest {
    title: string;
    /** Пусто — сервер сформирует из названия */
    slug?: string | null;
    description?: string | null;
    specialtyId?: number | null;
    sortOrder: number;
    isActive: boolean;
}
