export interface INewsFormValues {
    title: string;
    summary: string;
    body: string;
    isPublished: boolean;
    /** Для поля datetime-local: «2026-11-09T14:30», время клиники */
    publishedAt: string;
    coverUrl: string;
    coverFile: File | null;
    removeCover: boolean;
}
