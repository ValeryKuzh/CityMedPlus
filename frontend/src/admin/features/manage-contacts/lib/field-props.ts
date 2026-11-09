import type { ContactErrors } from '../model/contact-errors';

/** Общие атрибуты поля: id, вид ввода и связь с текстом ошибки. */
export function fieldProps(id: string, errors: ContactErrors) {
    return {
        id,
        name: id,
        className: 'admin-input',
        'aria-invalid': Boolean(errors[id]),
        'aria-describedby': errors[id] ? `${id}-error` : undefined,
    };
}
