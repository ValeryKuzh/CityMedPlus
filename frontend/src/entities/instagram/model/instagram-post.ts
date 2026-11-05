/** Пост Instagram в том виде, в каком его отдаёт наш бэкенд (GET /api/socials/instagram/latest). */
export interface IInstagramPost {
    id: string;
    /** Картинка поста; для видео — обложка (бэкенд подставляет thumbnail_url) */
    imageUrl: string;
    /** Ссылка на пост в Instagram */
    permalink: string;
    caption?: string | null;
    /** ISO-дата публикации */
    timestamp: string;
}
