import { DEFAULT_ABOUT_PAGE, type AboutPage } from '@/shared/config';
import { useAsyncData } from '@/shared/lib';
import { infoPageApi } from '../api/info-page.api';

let cache: Promise<AboutPage> | null = null;

const load = () => (cache ??= infoPageApi.getAbout().catch(() => DEFAULT_ABOUT_PAGE));

/** Сбросить кэш после сохранения в админке. */
export const invalidateAboutPage = () => {
    cache = null;
};

/** Страница «О центре»: пока грузится или API недоступен, возвращает текст из кода. */
export function useAboutPage(): AboutPage {
    const { data } = useAsyncData('about-page', load);
    return data ?? DEFAULT_ABOUT_PAGE;
}
