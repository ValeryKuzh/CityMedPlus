import type { ClinicLocation } from './clinic-location';
import type { SocialLink } from './social-link';

export interface ClinicInfo {
    city: string;
    /** «ул. 2-я Ленинская, 21» — общий адрес здания */
    street: string;
    /** Координаты здания — метка на карте и точка маршрута */
    coordinates: { lat: number; lon: number };
    /** Ориентиры, по которым здание легко найти на месте */
    landmarks: string[];
    email: string;
    /** Общий режим работы — для шапки */
    hours: string;
    locations: ClinicLocation[];
    socials: SocialLink[];
}
