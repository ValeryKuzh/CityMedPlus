export interface INewsSummary {
    id: number;
    title: string;
    summary: string;
    coverUrl: string | null;
    /** ISO UTC: «2026-11-09T08:30:00Z» */
    publishedAt: string;
}
