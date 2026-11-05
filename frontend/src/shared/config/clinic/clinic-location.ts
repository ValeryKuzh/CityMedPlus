import type { ClinicPhone } from './clinic-phone';

/** Помещение центра со своим ресепшеном и телефонами. */
export interface ClinicLocation {
    id: string;
    /** Порядковый номер — совпадает с меткой на карточке */
    index: number;
    /** «Помещение 52» */
    title: string;
    /** «пом. 52» — для компактных мест */
    shortTitle: string;
    hours: string;
    phones: ClinicPhone[];
    /** Как найти: вход, этаж, ориентир */
    note?: string;
}
