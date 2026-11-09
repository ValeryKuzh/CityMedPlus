import type { IInsurerFormValues } from './insurer-form-values';

/** Значения формы информационной страницы; список страховых и подсказка нужны только для «ДМС». */
export interface IPageFormValues {
    title: string;
    intro: string;
    body: string;
    insurers: IInsurerFormValues[];
    contactNote: string;
}
