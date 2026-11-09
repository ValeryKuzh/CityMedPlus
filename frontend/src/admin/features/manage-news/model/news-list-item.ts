/** Статья в списке управления новостями. */
export interface INewsListItem {
    id: number;
    title: string;
    summary: string;
    coverUrl: string | null;
    isPublished: boolean;
    /** Время клиники: «2026-11-09T14:30:00»; для будущей даты статья ещё не видна на сайте */
    publishedAt: string | null;
    updatedAt: string;
}
