import { COVER_ACCEPT, NEWS_LIMITS } from '../model/news-limits';

/** Проверка обложки до загрузки: тип и размер (сигнатуру файла всё равно проверит сервер). */
export function validateCoverFile(file: File): string | null {
    if (!COVER_ACCEPT.split(',').includes(file.type)) return 'Подойдёт картинка JPEG, PNG или WebP.';
    if (file.size > NEWS_LIMITS.coverMaxBytes) return `Файл больше ${NEWS_LIMITS.coverMaxBytes / (1024 * 1024)} МБ, уменьшите картинку.`;
    return null;
}
