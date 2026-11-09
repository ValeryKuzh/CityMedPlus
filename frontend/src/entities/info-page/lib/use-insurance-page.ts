import { DEFAULT_INSURANCE_PAGE, type InsurancePage } from '@/shared/config';
import { useAsyncData } from '@/shared/lib';
import { infoPageApi } from '../api/info-page.api';

let cache: Promise<InsurancePage> | null = null;

const load = () => (cache ??= infoPageApi.getInsurance().catch(() => DEFAULT_INSURANCE_PAGE));

/** Сбросить кэш после сохранения в админке. */
export const invalidateInsurancePage = () => {
    cache = null;
};

/** Страница «ДМС»: пока грузится или API недоступен, возвращает текст из кода. */
export function useInsurancePage(): InsurancePage {
    const { data } = useAsyncData('insurance-page', load);
    return data ?? DEFAULT_INSURANCE_PAGE;
}
