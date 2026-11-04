export function formatPhoneHref(phone: string): string {
    return `tel:${phone.replace(/[^\d+]/g, '')}`;
}
