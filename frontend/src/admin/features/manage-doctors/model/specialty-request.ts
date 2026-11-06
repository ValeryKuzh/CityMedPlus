/** Тело POST/PUT /api/specialties (SpecialtyRequest в Doctor.Contracts). */
export interface ISpecialtyRequest {
    name: string;
    description?: string | null;
}
