export interface INewsRequest {
    title: string;
    summary: string;
    body: string;
    /** null: сервер сделает ссылку из заголовка */
    isPublished: boolean;
    publishedAt: string | null;
}
