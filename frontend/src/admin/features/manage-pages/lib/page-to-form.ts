import type { AboutPage, InsurancePage } from '@/shared/config';
import type { IPageFormValues } from '../model/page-form-values';

export function aboutToForm(page: AboutPage): IPageFormValues {
    return { title: page.title, intro: page.intro, body: page.body, insurers: [], contactNote: '' };
}

export function insuranceToForm(page: InsurancePage): IPageFormValues {
    return {
        title: page.title,
        intro: page.intro,
        body: page.body,
        insurers: page.insurers.map((insurer) => ({ name: insurer.name, note: insurer.note ?? '' })),
        contactNote: page.contactNote,
    };
}
