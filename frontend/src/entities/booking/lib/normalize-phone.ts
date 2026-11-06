const MOBILE_CODES = ['25', '29', '33', '44'];

/**
 * Белорусский номер в виде +375XXXXXXXXX или null. Те же правила, что на сервере (PhoneNumber.Normalize),
 * чтобы ошибку в номере показать сразу, ещё до отправки.
 */
export function normalizePhone(input: string): string | null {
    const digits = input.replace(/\D/g, '');
    let national: string;
    if (digits.length === 12 && digits.startsWith('375')) national = digits.slice(3);
    else if (digits.length === 11 && digits.startsWith('80')) national = digits.slice(2);
    else if (digits.length === 9) national = digits;
    else return null;

    const isMobile = MOBILE_CODES.some((code) => national.startsWith(code));
    const isLandline = national[0] === '1' || national[0] === '2';
    return isMobile || isLandline ? `+375${national}` : null;
}
