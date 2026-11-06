/** RoomResponse из Booking API — кабинет. */
export interface IRoom {
    id: number;
    /** Помещение центра: id из CLINIC.locations */
    locationId: string;
    title: string;
    isActive: boolean;
}
