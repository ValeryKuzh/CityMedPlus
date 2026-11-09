/** Число из поля формы; запятая тоже подходит как разделитель. NaN, если это не число. */
export function parseCoordinate(text: string): number {
    const normalized = text.trim().replace(',', '.');
    return normalized === '' ? Number.NaN : Number(normalized);
}
