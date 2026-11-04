export function getMapsUrl(address: string): string {
    return `https://yandex.by/maps/?text=${encodeURIComponent(address)}`;
}
