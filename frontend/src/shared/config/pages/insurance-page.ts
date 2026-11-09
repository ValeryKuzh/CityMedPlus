import type { Insurer } from './insurer';

/** Страница «ДМС»: текст, список страховых компаний и подсказка, как уточнить условия. */
export interface InsurancePage {
    title: string;
    intro: string;
    body: string;
    insurers: Insurer[];
    contactNote: string;
}
