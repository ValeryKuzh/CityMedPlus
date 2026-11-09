import type { PageErrors } from '../model/page-errors';
import type { IPageFormValues } from '../model/page-form-values';
import { PAGE_LIMITS } from '../model/page-limits';

/** id полей списка страховых: insurer-0-name, insurer-0-note. */
export const insurerFieldId = (index: number, field: 'name' | 'note') => `insurer-${index}-${field}`;

function checkText(errors: PageErrors, id: string, value: string, max: number, required: boolean) {
    const text = value.trim();
    if (required && text.length === 0) errors[id] = 'Заполните поле';
    else if (text.length > max) errors[id] = `Не длиннее ${max} символов`;
}

/** Те же правила, что у Content API: ошибки видны сразу, до отправки. */
export function validatePage(values: IPageFormValues, withInsurers: boolean): PageErrors {
    const errors: PageErrors = {};
    checkText(errors, 'title', values.title, PAGE_LIMITS.title, true);
    checkText(errors, 'intro', values.intro, PAGE_LIMITS.intro, true);
    checkText(errors, 'body', values.body, PAGE_LIMITS.body, true);

    if (withInsurers) {
        checkText(errors, 'contactNote', values.contactNote, PAGE_LIMITS.contactNote, false);
        if (values.insurers.length > PAGE_LIMITS.insurers) errors.insurers = `Страховых компаний не больше ${PAGE_LIMITS.insurers}`;
        values.insurers.forEach((insurer, index) => {
            checkText(errors, insurerFieldId(index, 'name'), insurer.name, PAGE_LIMITS.insurerName, true);
            checkText(errors, insurerFieldId(index, 'note'), insurer.note, PAGE_LIMITS.insurerNote, false);
        });
    }
    return errors;
}
