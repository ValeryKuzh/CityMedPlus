import type { INewsFormValues } from '../model/news-form-values';
import type { INewsRequest } from '../model/news-request';

export function formToRequest(values: INewsFormValues): INewsRequest {
    return {
        title: values.title.trim(),
        summary: values.summary.trim(),
        body: values.body.trim(),
        isPublished: values.isPublished,
        publishedAt: values.publishedAt ? `${values.publishedAt}:00` : null,
    };
}
