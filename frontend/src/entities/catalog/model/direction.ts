/** DirectionResponse из Catalog API — карточка направления. */
export interface IDirection {
    id: number;
    title: string;
    /** Адрес страницы: /services/{slug} */
    slug: string;
    description?: string | null;
    /** Специальность врачей в Doctor API (null — без врачей) */
    specialtyId?: number | null;
    sortOrder: number;
    isActive: boolean;
    /** Сколько услуг видно на сайте */
    servicesCount: number;
    /** Минимальная цена среди видимых услуг */
    minPrice?: number | null;
}
