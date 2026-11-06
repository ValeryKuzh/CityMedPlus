/** DoctorSummaryResponse из Doctor API — карточка в каталоге. */
export interface IDoctorSummary {
    id: number;
    surname: string;
    name: string;
    patronymic?: string | null;
    position: string;
    photoUrl?: string | null;
    /** false — врач скрыт с сайта; таких API отдаёт только админке (includeInactive=true) */
    isActive: boolean;
}
