import type { INewsDetails } from '../model/news-details';
import type { INewsFormValues } from '../model/news-form-values';
import { toClinicLocal } from './to-clinic-local';

export const EMPTY_NEWS_FORM: INewsFormValues = {
    title: '',
    summary: '',
    body: '',
    isPublished: false,
    publishedAt: '',
    coverUrl: '',
    coverFile: null,
    removeCover: false,
};

export function newsToForm(news: INewsDetails): INewsFormValues {
    return {
        title: news.title,
        summary: news.summary,
        body: news.body,
        isPublished: news.isPublished,
        publishedAt: news.publishedAt ? toClinicLocal(news.publishedAt).slice(0, 16) : '',
        coverUrl: news.coverUrl ?? '',
        coverFile: null,
        removeCover: false,
    };
}
