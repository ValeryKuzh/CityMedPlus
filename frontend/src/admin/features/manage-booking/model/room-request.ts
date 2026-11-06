/** Тело POST/PUT /api/rooms. */
export interface IRoomRequest {
    locationId: string;
    title: string;
    isActive: boolean;
}
