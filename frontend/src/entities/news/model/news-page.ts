import type { INewsSummary } from './news-summary';

export interface INewsPage {
    items: INewsSummary[];
    total: number;
    page: number;
    pageSize: number;
}
