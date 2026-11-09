import type { AboutPage, InsurancePage } from '@/shared/config';
import type { IPageFormValues } from '../model/page-form-values';

export function formToAbout(values: IPageFormValues): AboutPage {
    return { title: values.title.trim(), intro: values.intro.trim(), body: values.body.trim() };
}

export function formToInsurance(values: IPageFormValues): InsurancePage {
    return {
        title: values.title.trim(),
        intro: values.intro.trim(),
        body: values.body.trim(),
        insurers: values.insurers.map((insurer) => ({ name: insurer.name.trim(), note: insurer.note.trim() || null })),
        contactNote: values.contactNote.trim(),
    };
}
