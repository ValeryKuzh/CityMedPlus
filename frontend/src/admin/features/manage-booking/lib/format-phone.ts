/** «+375291234567» → «+375 (29) 123-45-67». */
export function formatPhone(phone: string): string {
    const digits = phone.replace(/\D/g, '');
    if (digits.length !== 12) return phone;
    return `+${digits.slice(0, 3)} (${digits.slice(3, 5)}) ${digits.slice(5, 8)}-${digits.slice(8, 10)}-${digits.slice(10)}`;
}
