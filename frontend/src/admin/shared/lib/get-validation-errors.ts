import { isAxiosError } from 'axios';

/**
 * Ошибки полей из ValidationProblemDetails (400). Ключи приводим к camelCase:
 * ASP.NET отдаёт их по имени свойства («Surname») или JSON-путём («$.surname»).
 */
export function getValidationErrors(error: unknown): Record<string, string> {
    if (!isAxiosError(error) || error.response?.status !== 400) {
        return {};
    }

    const errors = (error.response.data as { errors?: Record<string, string[]> } | undefined)?.errors;
    if (!errors) {
        return {};
    }

    const result: Record<string, string> = {};
    for (const [key, messages] of Object.entries(errors)) {
        const field = key.replace(/^\$\./, '').split('.')[0];
        const camel = field.charAt(0).toLowerCase() + field.slice(1);
        if (messages.length > 0 && !result[camel]) {
            result[camel] = messages[0];
        }
    }
    return result;
}
