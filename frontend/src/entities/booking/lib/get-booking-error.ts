import axios from 'axios';

/** Ошибки полей с сервера (ключи — как в JSON) и общее сообщение. */
export interface IBookingError {
    status?: number;
    fields: Record<string, string>;
    message: string;
}

/** Разбирает ответ Booking API: 400 — ошибки полей, 409 — время занято, 429 — слишком много попыток. */
export function getBookingError(error: unknown): IBookingError {
    if (!axios.isAxiosError(error) || !error.response) {
        return { fields: {}, message: 'Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.' };
    }

    const { status, data } = error.response;
    if (status === 429) {
        return { status, fields: {}, message: 'Слишком много попыток подряд. Подождите несколько минут или позвоните нам.' };
    }

    const fields: Record<string, string> = {};
    const errors = (data as { errors?: Record<string, string[]> } | undefined)?.errors;
    if (errors) {
        for (const [key, messages] of Object.entries(errors)) {
            const field = key.charAt(0).toLowerCase() + key.slice(1);
            if (messages[0]) fields[field] = messages[0];
        }
    }

    const detail = (data as { detail?: string } | undefined)?.detail;
    return {
        status,
        fields,
        message: detail ?? (Object.keys(fields).length > 0 ? 'Проверьте отмеченные поля.' : 'Не получилось. Попробуйте ещё раз или позвоните нам.'),
    };
}
