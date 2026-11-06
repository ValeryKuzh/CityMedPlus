import { isAxiosError } from 'axios';

/** true, если API ответил 404 (или мок бросил ошибку со status 404). */
export function isNotFoundError(error: unknown): boolean {
    if (isAxiosError(error)) {
        return error.response?.status === 404;
    }
    return typeof error === 'object' && error !== null && (error as { status?: number }).status === 404;
}
