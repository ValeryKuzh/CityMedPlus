/** MedicalServiceResponse из Catalog API. */
export interface IMedicalService {
    id: number;
    directionId: number;
    directionTitle: string;
    /** Адрес страницы направления: /services/{slug} */
    directionSlug: string;
    title: string;
    /** Цена в белорусских рублях */
    price: number;
    /** true — «от {price} руб.» */
    isPriceFrom: boolean;
    /** Длительность в минутах — только для администрирования */
    durationMinutes?: number | null;
    /** Услугу можно заказать через заявку на сайте (длительность задана) */
    isOnlineBookable?: boolean;
    /** Памятка пациенту: как подготовиться */
    preparation?: string | null;
    sortOrder: number;
    isActive: boolean;
}
