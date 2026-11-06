import { isAxiosError } from 'axios';

/** Понятное сообщение об ошибке запроса: из ProblemDetails бэкенда или по статусу. */
export function getApiErrorMessage(error: unknown, fallback = 'Что-то пошло не так. Попробуйте ещё раз.'): string {
    if (!isAxiosError(error)) {
        return fallback;
    }

    if (!error.response) {
        return 'Нет связи с сервером. Проверьте подключение и попробуйте ещё раз.';
    }

    const data = error.response.data as { detail?: string; title?: string } | undefined;

    switch (error.response.status) {
        case 401:
            return 'Сессия истекла. Войдите снова.';
        case 403:
            return 'Недостаточно прав для этого действия.';
        case 404:
            return data?.detail || 'Запись не найдена — возможно, её уже удалили.';
        case 429:
            return 'Слишком много попыток. Подождите минуту и попробуйте снова.';
        default:
            return data?.detail || data?.title || fallback;
    }
}
