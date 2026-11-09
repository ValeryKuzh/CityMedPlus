import type { INewsSummary } from './news-summary';

export interface INewsDetails extends INewsSummary {
    /** Простой текст: абзацы через пустую строку, «## » подзаголовок, «- » пункт списка */
    body: string;
}
