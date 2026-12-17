export type CookieConsent = 'all' | 'necessary';

const STORAGE_KEY = 'cookie-consent';

export function readCookieConsent(): CookieConsent | null {
    try {
        const value = window.localStorage.getItem(STORAGE_KEY);
        return value === 'all' || value === 'necessary' ? value : null;
    } catch {
        return null;
    }
}

export function saveCookieConsent(value: CookieConsent) {
    try {
        window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
        // Хранилище недоступно: баннер просто покажется снова
    }
}
