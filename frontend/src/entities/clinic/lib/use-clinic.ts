import { CLINIC, type ClinicInfo } from '@/shared/config';
import { useAsyncData } from '@/shared/lib';
import { clinicApi } from '../api/clinic.api';

let cache: Promise<ClinicInfo> | null = null;

/** Один запрос на все компоненты; при ошибке API используем данные из кода, чтобы сайт не оставался без телефонов. */
const loadClinic = () => (cache ??= clinicApi.getContacts().catch(() => CLINIC));

/** Сбросить кэш после сохранения контактов в админке: следующий useClinic прочитает свежие данные. */
export const invalidateClinic = () => {
    cache = null;
};

/** Контакты клиники: пока грузятся или API недоступен, возвращает данные из кода (CLINIC), поэтому значение всегда есть. */
export function useClinic(): ClinicInfo {
    const { data } = useAsyncData('clinic-contacts', loadClinic);
    return data ?? CLINIC;
}

/** Номер, который показываем крупно, когда место есть только для одного: городской номер главного помещения. */
export function getMainPhone(clinic: ClinicInfo) {
    return (clinic.locations.find((location) => location.isMain) ?? clinic.locations[0]).phones[0];
}
