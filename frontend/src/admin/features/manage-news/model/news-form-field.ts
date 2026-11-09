import type { INewsFormValues } from './news-form-values';

export type NewsFormField = keyof INewsFormValues;

export type NewsFormErrors = Partial<Record<NewsFormField, string>>;
