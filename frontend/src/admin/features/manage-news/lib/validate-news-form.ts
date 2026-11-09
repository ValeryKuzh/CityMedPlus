import type { NewsFormErrors } from '../model/news-form-field';
import type { INewsFormValues } from '../model/news-form-values';
import { NEWS_LIMITS } from '../model/news-limits';
import { validateCoverFile } from './validate-cover-file';

/** Те же ограничения, что на сервере. */
export function validateNewsForm(values: INewsFormValues): NewsFormErrors {
    const errors: NewsFormErrors = {};

    if (!values.title.trim()) errors.title = 'Введите заголовок';
    else if (values.title.length > NEWS_LIMITS.title) errors.title = `Не длиннее ${NEWS_LIMITS.title} символов`;

    if (!values.summary.trim()) errors.summary = 'Напишите короткое описание для списка новостей';
    else if (values.summary.length > NEWS_LIMITS.summary) errors.summary = `Не длиннее ${NEWS_LIMITS.summary} символов`;

    if (!values.body.trim()) errors.body = 'Напишите текст новости';
    else if (values.body.length > NEWS_LIMITS.body) errors.body = `Не длиннее ${NEWS_LIMITS.body} символов`;

    if (values.coverFile) {
        const problem = validateCoverFile(values.coverFile);
        if (problem) errors.coverFile = problem;
    }

    return errors;
}
