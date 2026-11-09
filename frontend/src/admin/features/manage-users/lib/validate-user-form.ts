import type { UserFormErrors } from '../model/user-form-errors';
import type { IUserFormValues } from '../model/user-form-values';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Те же правила, что в Identity: email, ФИО до 150 знаков, пароль 8–128 знаков с буквой, цифрой и без пробелов. */
export function validateUserForm(values: IUserFormValues, withPassword: boolean): UserFormErrors {
    const errors: UserFormErrors = {};

    const email = values.email.trim();
    if (!email) errors.email = 'Укажите email — это логин для входа.';
    else if (email.length > 256 || !EMAIL_PATTERN.test(email)) errors.email = 'Введите email в формате name@example.ru.';

    const fullName = values.fullName.trim();
    if (!fullName) errors.fullName = 'Укажите имя сотрудника.';
    else if (fullName.length > 150) errors.fullName = 'Не длиннее 150 символов.';

    if (withPassword) {
        const { password } = values;
        if (password.length < 8) errors.password = 'Пароль не короче 8 символов.';
        else if (password.length > 128) errors.password = 'Пароль не длиннее 128 символов.';
        else if (/\s/.test(password)) errors.password = 'Пароль не должен содержать пробелов.';
        else if (!/\p{L}/u.test(password)) errors.password = 'В пароле нужна хотя бы одна буква.';
        else if (!/\d/.test(password)) errors.password = 'В пароле нужна хотя бы одна цифра.';
    }

    return errors;
}
